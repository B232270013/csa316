const {test} = require('node:test');
const assert = require('node:assert/strict');
const {ValidationError, validateEvent, createEvent} = require('../src/validation');
const now = Date.parse('2026-01-01T00:00:00Z');
const future = '2030-06-01T10:00:00Z';

test('normal: accepts a future event', () => {
  const result = validateEvent({title:'Meeting', date:future}, now);
  assert.equal(result.title, 'Meeting');
  assert.equal(result.date, '2030-06-01T10:00:00.000Z');
});

test('normal: trims title and defaults optional description', () => {
  const result = validateEvent({title:'  Picnic  ', date:'2030-01-01'}, now);
  assert.deepEqual(result, {title:'Picnic', description:'', date:'2030-01-01T00:00:00.000Z'});
});

test('normal: preserves description and normalizes an explicit timezone', () => {
  const result = validateEvent({title:'Уулзалт', description:'Бүлгийн уулзалт', date:'2030-06-01T18:00:00+08:00'}, now);
  assert.equal(result.description, 'Бүлгийн уулзалт');
  assert.equal(result.date, '2030-06-01T10:00:00.000Z');
});

test('edge: rejects a blank title', () => {
  assert.throws(() => validateEvent({title:'  ', date:future}, now), /Invalid title/);
});

test('edge: rejects a past date', () => {
  assert.throws(() => validateEvent({title:'Meeting', date:'2020-01-01'}, now), /Invalid date/);
});

test('boundary: accepts exactly 120 title characters', () => {
  assert.equal(validateEvent({title:'a'.repeat(120), date:future}, now).title.length, 120);
});

test('boundary: rejects 121 title characters', () => {
  assert.throws(() => validateEvent({title:'a'.repeat(121), date:future}, now), /Invalid title/);
});

test('edge: rejects missing input', () => {
  for (const input of [undefined, null, {}]) {
    assert.throws(() => validateEvent(input, now), /Invalid title/);
  }
});

test('edge: rejects non-string titles', () => {
  for (const title of [42, false, [], {}]) {
    assert.throws(() => validateEvent({title, date:future}, now), /Invalid title/);
  }
});

test('edge: rejects an unparseable date', () => {
  assert.throws(() => validateEvent({title:'Meeting', date:'not-a-date'}, now), /Invalid date/);
});

test('edge: rejects a non-string date', () => {
  assert.throws(() => validateEvent({title:'Meeting', date:123456}, now), /Invalid date/);
});

test('boundary: an event at the current instant is not future', () => {
  assert.throws(() => validateEvent({title:'Meeting', date:'2026-01-01T00:00:00Z'}, now), /Invalid date/);
});

test('mock: writes exactly one normalized event to the repository', async () => {
  const calls = [];
  const repo = {async create(event) {calls.push(event); return {id:'mock', ...event};}};
  const result = await createEvent(repo, {title:'  Meeting  ', date:future}, now);
  assert.equal(result.id, 'mock');
  assert.deepEqual(calls, [{title:'Meeting', description:'', date:'2030-06-01T10:00:00.000Z'}]);
});

test('mock: invalid input never reaches the repository', async () => {
  let calls = 0;
  const repo = {async create() {calls += 1;}};
  await assert.rejects(createEvent(repo, {title:'', date:future}, now), /Invalid title/);
  assert.equal(calls, 0);
});

test('mock: repository failure propagates to the caller', async () => {
  const repo = {async create() {throw new Error('Storage unavailable');}};
  await assert.rejects(createEvent(repo, {title:'Meeting', date:future}, now), /Storage unavailable/);
});

test('normalization does not mutate the submitted object', () => {
  const input = Object.freeze({title:'  Meeting  ', description:'Hello', date:future});
  const result = validateEvent(input, now);
  assert.equal(input.title, '  Meeting  ');
  assert.equal(input.date, future);
  assert.notEqual(result, input);
});

test('calendar: rejects impossible days and non-leap February 29', () => {
  for (const date of ['2030-02-30T10:00:00Z', '2030-02-29', '2030-04-31', '2030-13-01']) {
    assert.throws(() => validateEvent({title:'Meeting', date}, now), /Invalid date/);
  }
});

test('calendar: accepts a real leap day', () => {
  assert.equal(validateEvent({title:'Leap day', date:'2032-02-29'}, now).date, '2032-02-29T00:00:00.000Z');
});

test('date format: rejects locale-dependent date strings', () => {
  assert.throws(() => validateEvent({title:'Meeting', date:'June 1, 2030'}, now), /Invalid date/);
});

test('date format: a date-time requires an explicit timezone', () => {
  assert.throws(() => validateEvent({title:'Meeting', date:'2030-06-01T10:00:00'}, now), /Invalid date/);
});

test('date format: accepts minute precision with an explicit offset', () => {
  assert.equal(validateEvent({title:'Meeting', date:'2030-06-01T18:00+08:00'}, now).date, '2030-06-01T10:00:00.000Z');
});

test('title limit applies after trimming surrounding whitespace', () => {
  assert.equal(validateEvent({title:' '+ 'x'.repeat(120) +' ', date:future}, now).title.length, 120);
});

test('description: accepts exactly 1000 characters without data loss', () => {
  const description = 'x'.repeat(1000);
  assert.equal(validateEvent({title:'Meeting', description, date:future}, now).description, description);
});

test('description: rejects 1001 characters instead of truncating', () => {
  assert.throws(() => validateEvent({title:'Meeting', description:'x'.repeat(1001), date:future}, now), /Invalid description/);
});

test('description: rejects non-string values instead of silently discarding them', () => {
  for (const description of [null, 42, [], {}]) {
    assert.throws(() => validateEvent({title:'Meeting', description, date:future}, now), /Invalid description/);
  }
});

test('validation failures have a specific error type for the HTTP boundary', () => {
  assert.throws(() => validateEvent({title:'', date:future}, now), ValidationError);
});
