#!/usr/bin/env node
'use strict';

const fs = require('node:fs');
const { MAX_BYTES, check, summary } = require('./hostfit.js');
const usage = 'node cli.cjs <composer.json|composer.lock> --host <profile.json> [--dev] [--json]';
const errors = {
  manifest: 'Expected a Composer manifest or lock file with valid platform requirements.',
  php: 'Supply a PHP version such as "8.3.12" in the host profile.',
  extensions: 'Expected extension names such as ["intl", "redis=6.1.0"].',
  duplicate: 'Two versions were supplied for one extension.',
  input: 'Both files must be readable JSON of at most 8 MiB each.',
  usage
};

function load(file) {
  try {
    const info = fs.statSync(file);
    if (!info.isFile() || info.size > MAX_BYTES) throw new Error();
    return JSON.parse(fs.readFileSync(file, 'utf8').replace(/^\uFEFF/, ''));
  } catch { throw new Error('input'); }
}

function run(args) {
  if (args.includes('--help') || args.includes('-h')) {
    console.log(usage + '\nExit codes: 0 matched, 1 mismatch, 2 review needed, 3 invalid input.');
    return;
  }
  const source = args.shift();
  let profile, dev = false, json = false;
  while (args.length) {
    const flag = args.shift();
    if (flag === '--host' && !profile) profile = args.shift();
    else if (flag === '--dev') dev = true;
    else if (flag === '--json') json = true;
    else throw new Error('usage');
  }
  if (!source || !profile || source.startsWith('-') || profile.startsWith('-')) throw new Error('usage');
  const report = check(load(source), load(profile), { dev });
  console.log(json ? JSON.stringify(report, null, 2) : summary(report));
  process.exitCode = { pass: 0, fix: 1, review: 2 }[report.status];
}

try { run(process.argv.slice(2)); }
catch (err) {
  console.error('HostFit PHP | ' + (errors[err.message] || errors.input));
  process.exitCode = 3;
}
