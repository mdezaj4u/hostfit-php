/* Shared by the offline page and CLI. No DOM, filesystem or network access. */
(function (target) {
  'use strict';

  const MAX_BYTES = 8 * 1024 * 1024;
  const statuses = ['fix', 'review', 'pass'];
  const versionPattern = /^v?(\d{1,6})(?:\.(\d{1,6}))?(?:\.(\d{1,6}))?$/i;
  const object = value => value !== null && typeof value === 'object' && !Array.isArray(value);
  const own = (value, key) => Object.prototype.hasOwnProperty.call(value, key);

  function version(value) {
    const m = typeof value === 'string' && value.match(versionPattern);
    return m ? m.slice(1).filter(x => x !== undefined).map(Number) : null;
  }

  function compare(a, b) {
    for (let i = 0; i < 3; i++) {
      const delta = (a[i] || 0) - (b[i] || 0);
      if (delta !== 0) return Math.sign(delta);
    }
    return 0;
  }

  function bump(parts, slot) {
    return [...parts.slice(0, slot), parts[slot] + 1];
  }

  // Parse a deliberately bounded, stable-numeric subset of Composer syntax.
  // Unknown syntax propagates to a review instead of silently passing.
  function compile(constraint) {
    if (typeof constraint !== 'string' || !constraint.trim() || constraint.length > 256) return null;
    const boundaries = [];
    function condition(operator, ref) {
      boundaries.push(ref);
      return current => {
        const d = compare(current, ref);
        switch (operator) {
          case '>': return d > 0;
          case '<': return d < 0;
          case '>=': return d >= 0;
          case '<=': return d <= 0;
          case '!=': return d !== 0;
          default: return d === 0;
        }
      };
    }
    function atom(token) {
      if (/^[x*]$/i.test(token)) return () => true;
      const wildcard = token.match(/^v?(\d{1,6}(?:\.\d{1,6})?)\.[*x]$/i);
      if (wildcard) {
        const prefix = version(wildcard[1]);
        return curr => prefix.every((n, i) => n === curr[i]);
      }
      const m = token.match(/^(>=|<=|!=|==|=|>|<|\^|~)?(v?[\d.]+)$/i);
      if (!m) return null;
      const v = version(m[2]);
      if (!v) return null;
      if (m[1] === '^' || m[1] === '~') {
        const first = v.findIndex(n => n > 0);
        const slot = m[1] === '~' ? Math.max(0, v.length - 2) : first < 0 ? v.length - 1 : first;
        const lo = condition('>=', v);
        const hi = condition('<', bump(v, slot));
        return curr => lo(curr) && hi(curr);
      }
      return condition(m[1], v);
    }
    const branches = [];
    for (const part of constraint.split(/\|\|?/)) {
      const clause = part.trim();
      if (!clause || /(^,|,\s*,|,$)/.test(clause)) return null;
      const range = clause.match(/^(\S+)\s+-\s+(\S+)$/);
      if (range) {
        const a = version(range[1]), b = version(range[2]);
        if (!a || !b) return null;
        branches.push([condition('>=', a), b.length < 3
          ? condition('<', bump(b, b.length - 1)) : condition('<=', b)]);
      } else {
        const tests = clause.replace(/(>=|<=|!=|==|[=<>~^])\s+(?=[v\d])/gi, '$1')
          .split(/[\s,]+/).map(atom);
        if (tests.includes(null)) return null;
        branches.push(tests);
      }
    }
    return { boundaries, accepts: v => branches.some(group => group.every(test => test(v))) };
  }

  function matches(actual, constraint) {
    const v = version(actual);
    const rule = compile(constraint);
    if (!rule || !v || v.length < 2) return null;
    if (v.length === 3) return rule.accepts(v);

    // A panel may only say "8.2". Truth can change at a constraint's
    // endpoints or just after them. Never assume that the patch is zero.
    const patches = new Set([0]);
    for (const point of rule.boundaries) {
      if (v[0] !== point[0] || v[1] !== (point[1] || 0)) continue;
      const patch = point[2] || 0;
      patches.add(patch);
      patches.add(patch + 1);
    }
    const answers = new Set(Array.from(patches, p => rule.accepts([...v, p])));
    return answers.size === 1 ? answers.has(true) : null;
  }

  function parseExtensions(input) {
    const map = new Map();
    if (input === undefined) return map;
    if (Array.isArray(input) && input.every(x => typeof x === 'string')) input = input.join('\n');
    if (typeof input !== 'string' || input.length > 32768) throw new Error('extensions');
    const modules = input.replace(/^\s*\[(?:PHP|Zend) Modules\]\s*$/gim, '')
      .replace(/\bzend opcache\b/ig, 'zend-opcache').replace(/\b(?:ioncube|ioncube php) loader\b/ig, 'ioncube-loader');
    for (let item of modules.split(/[\s,;]+/)) {
      if (!item) continue;
      item = item.toLowerCase().replace(/^ext-/, '');
      const m = item.match(/^([a-z0-9][a-z0-9_.-]{0,79})(?:=(v?\d{1,6}\.\d{1,6}(?:\.\d{1,6})?))?$/);
      if (!m) throw new Error('extensions');
      const name = 'ext-' + m[1];
      const previous = map.get(name);
      if (previous && m[2] && previous !== m[2]) throw new Error('duplicate');
      map.set(name, m[2] || previous || null);
    }
    return map;
  }

  const platform = /^(?:php(?:-64bit|-ipv6|-zts|-debug)?|hhvm|composer(?:-plugin-api|-runtime-api)?|(?:ext|lib)-[a-z0-9][a-z0-9_.-]{0,79})$/;
  function collect(input, dev) {
    if (!object(input)) throw new Error('manifest');
    const lock = own(input, 'packages');
    const groups = new Map(), providers = new Map();
    let packages = 0, count = 0;
    function links(table, owner, type = 'require') {
      if (table === undefined || (Array.isArray(table) && table.length === 0)) return;
      if (!object(table)) throw new Error('manifest');
      for (const [id, rule] of Object.entries(table)) {
        const name = id.toLowerCase();
        if (!platform.test(name)) {
          if (/^(?:lib|ext|php)-/.test(name) && !name.includes('/')) throw new Error('manifest');
          continue;
        }
        if (typeof rule !== 'string' || !rule.trim() || rule.length > 1024 || ++count > 25000) {
          throw new Error('manifest');
        }
        if (type === 'provider') {
          if (!providers.has(name)) providers.set(name, new Set());
          providers.get(name).add(owner);
        } else {
          if (!groups.has(name)) groups.set(name, []);
          groups.get(name).push({ owner, type, rule });
        }
      }
    }
    function dependencies(list) {
      if (list === undefined) return;
      if (!Array.isArray(list) || list.length > 10000) throw new Error('manifest');
      for (const pkg of list) {
        if (!object(pkg) || typeof pkg.name !== 'string' || pkg.name.length > 200 ||
            !/^[\w.-]+\/[\w.-]+$/.test(pkg.name)) throw new Error('manifest');
        packages++;
        links(pkg.require, pkg.name);
        links(pkg.conflict, pkg.name, 'conflict');
        links(pkg.provide, pkg.name, 'provider');
        links(pkg.replace, pkg.name, 'provider');
      }
    }
    if (lock) {
      if (own(input, 'require') || !Array.isArray(input.packages)) throw new Error('manifest');
      links(input.platform, 'root');
      dependencies(input.packages);
      if (dev) {
        links(input['platform-dev'], 'root-dev');
        dependencies(input['packages-dev']);
      }
    } else {
      if (!['require', 'require-dev', 'conflict'].some(k => own(input, k))) throw new Error('manifest');
      links(input.require, 'root');
      links(input.conflict, 'root', 'conflict');
      links(input.provide, 'root', 'provider');
      links(input.replace, 'root', 'provider');
      if (dev) links(input['require-dev'], 'root-dev');
    }
    return { groups, providers, packages, lock };
  }

  function check(input, host, { dev = false } = {}) {
    if (!object(host) || typeof host.php !== 'string' || !(version(host.php)?.length >= 2)) {
      throw new Error('php');
    }
    const ext = parseExtensions(host.extensions);
    const { groups, providers, packages, lock } = collect(input, dev);
    const items = [];
    for (const [name, requirements] of groups) {
      const isPHP = name === 'php';
      const supported = isPHP || name.startsWith('ext-');
      const present = isPHP || ext.has(name);
      const actual = isPHP ? host.php : ext.get(name) || null;
      const providedBy = [...(providers.get(name) || [])];
      for (const req of requirements) {
        const conflict = req.type === 'conflict';
        let reason = 'match';
        if (!supported) reason = 'platform';
        else if (!present) {
          if (!ext.size) reason = 'inventory';
          else if (!conflict) reason = 'missing';
        } else if (req.rule.trim() === '*') {
          if (conflict) reason = 'conflict';
        } else if (!actual) reason = 'version';
        else {
          const ok = matches(actual, req.rule);
          if (ok === null) reason = compile(req.rule) ? 'patch' : 'syntax';
          else if (ok === conflict) reason = conflict ? 'conflict' : 'mismatch';
        }
        if (providedBy.length && ((!conflict && reason !== 'match') || (conflict && !present))) {
          reason = 'provider';
        }
        req.reason = reason;
        req.status = reason === 'match' ? 'pass'
          : ['missing', 'conflict', 'mismatch'].includes(reason) ? 'fix' : 'review';
      }
      const status = statuses.find(s => requirements.some(r => s === r.status));
      const reason = requirements.find(r => r.status === status).reason;
      items.push({ name, actual, present, status, reason, requirements, providedBy });
    }
    items.sort((a, b) => statuses.indexOf(a.status) - statuses.indexOf(b.status) ||
      (a.name === 'php' ? -1 : b.name === 'php' ? 1 : a.name.localeCompare(b.name, 'en')));
    const counts = Object.fromEntries(statuses.map(s => [s, items.filter(i => i.status === s).length]));
    const status = counts.fix ? 'fix' : counts.review || !items.length ? 'review' : 'pass';
    return { source: lock ? 'composer.lock' : 'composer.json', dev: !!dev, packages,
      php: host.php, status, counts, items };
  }

  // Export only platform identifiers and fixed reason codes. Dependency
  // names, package URLs, raw constraints and other file contents stay out.
  function summary(result) {
    const { source, dev, php, status, counts, items } = result;
    const out = ['HostFit PHP | ' + source + ' | ' + (dev ? 'with dev' : 'production'),
      'PHP ' + php + ' | ' + status.toUpperCase(), '',
      counts.fix + ' to fix, ' + counts.review + ' to review, ' + counts.pass + ' matched'];
    if (!items.length) out.push('No platform constraints found. Check requirements manually.');
    for (const item of items) {
      if (item.status === 'pass') continue;
      const reasons = [...new Set(item.requirements.filter(r => r.status !== 'pass').map(r => r.reason))];
      out.push('- ' + item.name + ' | ' + item.status + ' | ' + reasons.join(', '));
    }
    if (source === 'composer.json') out.push('Direct constraints only. Check the lock file too.');
    return [...out, '', 'Based on a supplied PHP profile. Verify on the target runtime.'].join('\n');
  }

  const api = Object.freeze({ MAX_BYTES, check, matches, parseExtensions, summary });
  if (typeof module === 'object' && module.exports) module.exports = api;
  else target.HostFit = api;
})(globalThis);
