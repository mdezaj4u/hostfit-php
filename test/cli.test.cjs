'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { spawnSync } = require('node:child_process');
const path = require('node:path');
const run = (...args) => spawnSync(process.execPath, args, {
  cwd: path.resolve(__dirname, '..'), encoding: 'utf8', timeout: 5000
});
const cli = (...args) => run('cli.cjs', ...args);
const demo = ['examples/store.lock', '--host', 'examples/host.json'];

test('CLI exits 0 when constraints match', () => {
  const out = cli('examples/store.lock', '--host', 'examples/working-host.json');
  assert.equal(out.status, 0);
  assert.match(out.stdout, /7 matched/);
});
test('CLI reports mismatches with exit 1 and compact output', () => {
  const out = cli(...demo);
  assert.equal(out.status, 1);
  assert.match(out.stdout, /ext-intl/);
  assert.doesNotMatch(out.stdout, /sample\//);
});
test('CLI --json and --dev expose detailed, structured results', () => {
  const out = cli(...demo, '--json', '--dev');
  assert.equal(out.status, 1);
  assert.equal(JSON.parse(out.stdout).counts.fix, 4);
});
test('CLI returns 2 when manual review is needed', () => {
  const out = cli('examples/review.json', '--host', 'examples/host.json');
  assert.equal(out.status, 2);
  assert.match(out.stdout, /REVIEW/);
});
test('CLI rejects unreadable input and unexpected flags', () => {
  for (const args of [[], [...demo, '--bad'], ['missing', '--host', 'oops'], ['cli.cjs', '--host', 'foo']]) {
    const out = cli(...args);
    assert.equal(out.status, 3);
    assert.equal(out.stdout, '');
    assert.ok(out.stderr.startsWith('HostFit PHP'));
  }
});
test('portable browser file is reproducible', () => {
  const out = run('bundle.cjs', '--check');
  assert.equal(out.status, 0, out.stderr);
});
