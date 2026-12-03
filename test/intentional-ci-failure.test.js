// Lab 7 demonstration branch only. Never merge this intentionally failing test.
const {test} = require('node:test');
const assert = require('node:assert/strict');

test('Lab 7: intentional CI failure demonstration', () => {
  assert.equal(1, 2, 'Deliberate assertion failure for the Lab 7 red-run evidence');
});
