'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { matches } = require('../hostfit.js');

const cases = [
  ['^8.2', ['8.2.0', '8.3.11', '8.9.0'], ['8.1.99', '9.0.0']],
  ['^0.3', ['0.3.1'], ['0.2.9', '0.4.0']],
  ['^0.0.3', ['0.0.3'], ['0.0.2', '0.0.4']],
  ['~8.2', ['8.2.0', '8.5.5'], ['8.1.0', '9.0.0']],
  ['~8.2.1', ['8.2.1', '8.2.99'], ['8.2.0', '8.3.0']],
  ['~8', ['8.0.1'], ['9.0.0']],
  ['8.2.*', ['8.2.0', 'v8.2.3'], ['8.3.0']],
  ['8.x', ['8.12.13'], ['18.0.0']],
  ['*', ['7.4.0', '9.0.0'], []],
  ['8.1 - 8.2', ['8.1.0', '8.2.99'], ['8.0.99', '8.3.0']],
  ['8.1.4 - 8.2.3', ['8.1.4', '8.2.3'], ['8.1.3', '8.2.4']],
  ['>= 8.1, < 8.4 !=8.3.1', ['8.1.0', '8.3.2'], ['8.3.1', '8.4.0']],
  ['^7.4 || >=8.1 <8.3', ['7.4.9', '8.2.1'], ['8.0.0', '8.3.0']],
  ['7.4.* | 8.3.*', ['7.4.1', '8.3.2'], ['8.0.1']],
  ['>8.2.3 <=8.3', ['8.2.4', '8.3.0'], ['8.2.3', '8.3.1']],
  ['8.2', ['8.2.0'], ['8.2.1']],
  ['=v8.2.1', ['8.2.1'], ['8.2.0']]
];
for (const [rule, yes, no] of cases) {
  test('stable constraints | ' + rule, () => {
    for (const v of yes) assert.equal(matches(v, rule), true, v);
    for (const v of no) assert.equal(matches(v, rule), false, v);
  });
}

test('a minor version is conclusive only when the patch cannot change the result', () => {
  assert.equal(matches('8.2', '^8.1'), true);
  assert.equal(matches('8.2', '>=8.3'), false);
  assert.equal(matches('8.2', '>=8.2.5'), null);
  assert.equal(matches('8.2', '!=8.2.1'), null);
  assert.equal(matches('8.2', '=8.2.3'), null);
  assert.equal(matches('8.2', '<8.2.2 || >=8.2.2'), true);
  assert.equal(matches('8.2', '<8.2.2 || >=8.2.3'), null);
});
test('unrecognised syntax is never accepted on faith', () => {
  for (const rule of ['>=8.1@dev', 'dev-main', '8.2.0-beta', '', '!=', '1.2.3.4', '8 ||',
    '8.3..0', '', '<=8.0 , , >=8.0', '1'.repeat(300), null]) assert.equal(matches('8.3.0', rule), null);
});
