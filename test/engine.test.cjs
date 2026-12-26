'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { check, summary, parseExtensions } = require('../hostfit.js');
const store = JSON.parse(fs.readFileSync(path.join(__dirname, '../examples/store.lock'), 'utf8'));
const host = require('../examples/host.json');
const ready = require('../examples/working-host.json');
const one = (requirements, profile = host) => check({ require: requirements }, profile).items[0];
const item = (r, name) => r.items.find(i => i.name === name);

test('identifies the precise dependency that raised the PHP floor', () => {
  const r = check(store, host);
  assert.deepEqual(r.counts, { pass: 5, review: 0, fix: 2 });
  assert.equal(r.packages, 2);
  assert.deepEqual(item(r, 'php').requirements.filter(e => e.status === 'fix').map(e => e.owner), ['sample/receipts']);
  assert.equal(item(r, 'ext-intl').reason, 'missing');
});

test('working production profile matches the example', () => {
  const r = check(store, ready);
  assert.equal(r.status, 'pass');
  assert.equal(r.counts.pass, 7);
  assert.equal(r.packages, 2);
});

test('development mode adds both platform-dev and packages-dev', () => {
  const r = check(store, host, { dev: true });
  assert.equal(r.packages, 3);
  assert.equal(r.counts.fix, 4);
  assert.equal(item(r, 'ext-dom').status, 'fix');
  assert.equal(item(r, 'ext-xdebug').status, 'fix');
  assert.equal(item(r, 'php').requirements.length, 4);
});

test('deps own require-dev, suggestions and config overrides are ignored', () => {
  const r = check({ packages: [{ name: 'sample/pkg', require: { php: '^8.3' },
    'require-dev': { 'ext-foo': '*' }, suggest: { 'ext-bar': '*' } }],
    'platform-overrides': { php: '8.5.0' } }, host, { dev: true });
  assert.equal(r.items.length, 1);
  assert.equal(r.status, 'fix');
});

test('manifest ignores optional and non-platform packages', () => {
  const input = require('../examples/composer.json');
  assert.equal(check(input, host).items.length, 3);
  assert.equal(check(input, host, { dev: true }).counts.fix, 1);
  assert.equal(check(input, host).source, 'composer.json');
});

test('case, optional ext- prefix and php -m formatting are normalised', () => {
  const list = '[PHP Modules]\nPDO\npdo_mysql\nGD\n[Zend Modules]\nZend OPcache\n';
  assert.deepEqual([...parseExtensions(list).keys()], ['ext-pdo', 'ext-pdo_mysql', 'ext-gd', 'ext-zend-opcache']);
  assert.equal(parseExtensions('EXT-cURL, curl;ext-curl').size, 1);
});

test('an omitted extension version requests review', () => {
  assert.equal(one({ 'ext-gd': '^2' }).reason, 'version');
  assert.equal(one({ 'ext-gd': '^2' }, { php: '8.2', extensions: 'gd=2.3.1' }).status, 'pass');
  assert.equal(one({ 'ext-gd': '^2' }, { php: '8.2', extensions: 'gd=1.0.0' }).status, 'fix');
});

test('blank inventory is different from a module missing on a supplied list', () => {
  assert.equal(one({ 'ext-curl': '*' }, { php: '8.2' }).reason, 'inventory');
  assert.equal(one({ 'ext-curl': '*' }, { php: '8.2', extensions: [] }).status, 'review');
  assert.equal(one({ 'ext-curl': '*' }, host).reason, 'missing');
});

test('providers and replacements need review when an extension is absent', () => {
  for (const kind of ['provide', 'replace']) {
    const r = check({ platform: { 'ext-iconv': '*' }, packages: [
      { name: 'sample/polyfill', [kind]: { 'ext-iconv': '*' } }] }, host);
    assert.equal(r.status, 'review');
    assert.equal(item(r, 'ext-iconv').reason, 'provider');
    assert.deepEqual(item(r, 'ext-iconv').providedBy, ['sample/polyfill']);
  }
});

test('conflicts invert matching version rules', () => {
  const r = check({ conflict: { php: '<8.3', 'ext-gd': '*', 'ext-redis': '*' } }, host);
  assert.equal(item(r, 'php').reason, 'conflict');
  assert.equal(item(r, 'ext-gd').status, 'fix');
  assert.equal(item(r, 'ext-redis').status, 'pass');
});

test('unsupported platform types and syntax are reported for review', () => {
  for (const id of ['composer', 'composer-plugin-api', 'composer-runtime-api', 'php-64bit', 'lib-curl', 'hhvm']) {
    assert.equal(one({ [id]: '*' }).reason, 'platform');
  }
  assert.equal(one({ php: 'dev-old' }).reason, 'syntax');
  assert.equal(one({ php: '>=8.2.5' }, { php: '8.2' }).reason, 'patch');
});

test('no platform rules cannot produce a green report', () => {
  assert.equal(check({ packages: [], platform: [], 'platform-dev': {} }, host).status, 'review');
  assert.equal(check({ require: { 'demo/pkg': '^1' } }, host).status, 'review');
});

test('extension errors do not silently overwrite a version', () => {
  assert.throws(() => parseExtensions(['curl=1.1', 'ext-curl=1.2']), /duplicate/);
  assert.throws(() => parseExtensions('gd='), /extensions/);
  assert.throws(() => parseExtensions({ gd: true }), /extensions/);
  assert.throws(() => parseExtensions('a'.repeat(32769)), /extensions/);
  assert.equal(parseExtensions('curl=1.1 curl').get('ext-curl'), '1.1');
});

test('invalid profiles are rejected', () => {
  for (const php of ['8', '8.1.2a', 'PHP 8.2', 8.4, null, '8.1.x', '']) {
    assert.throws(() => check(store, { php }), /php/);
  }
});

test('reject structurally invalid files', () => {
  for (const data of [null, {}, [], { require: 'php' }, { require: { php: 8 } },
    { packages: [{ name: 'invalid' }] }, { packages: [], require: {} },
    { packages: {} }, { require: { 'ext-': '*' } }, { packages: [null] }]) {
    assert.throws(() => check(data, host), /manifest/);
  }
});

test('summary omits package names, constraints, repository URLs and unrelated extensions', () => {
  const r = check({ packages: [{ name: 'internal/product', require: { php: '^9.1', 'ext-curl': '*' },
    source: { url: 'https://private.invalid/path' } }] }, host);
  assert.match(summary(r), /ext-curl/);
  assert.doesNotMatch(summary(r), /internal|private|9\.1|mbstring/);
});
