// Run: node --test
const test = require('node:test');
const assert = require('node:assert/strict');
const { totalLabel, validityText } = require('../js/doc-terms.js');

test('total label follows the Incoterm code', () => {
  assert.equal(totalLabel('CPT - Carriage Paid To'), 'TOTAL CPT VALUE');
  assert.equal(totalLabel('FOB - FREE ON BOARD'), 'TOTAL FOB VALUE');
  assert.equal(totalLabel(' cif hamburg'), 'TOTAL CIF VALUE');
});

test('total label falls back to NET PAYABLE', () => {
  for (const v of ['', null, undefined, 'AS AGREED', 'FOBX', '- FOB']) assert.equal(totalLabel(v), 'NET PAYABLE');
  assert.equal(totalLabel('FOB - Free on Board', true), 'NET PAYABLE');
});

test('validity runs from the document date', () => {
  assert.equal(validityText('15', '2026-12-28'), 'VALID FOR 15 DAYS, UNTIL 12.01.2027');
  assert.equal(validityText(1, '2028-02-28'), 'VALID FOR 1 DAY, UNTIL 29.02.2028');
  assert.equal(validityText('30', ''), 'VALID FOR 30 DAYS');
});

test('blank or invalid validity prints nothing', () => {
  for (const v of ['', null, undefined, '0', '-5', '1.5', 'abc', '1000']) assert.equal(validityText(v, '2026-12-28'), '');
});
