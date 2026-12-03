const {test} = require('node:test');
const assert = require('node:assert/strict');
const {validateEvent, createEvent} = require('../src/validation');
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
