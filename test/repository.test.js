const {test} = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const os = require('node:os');
const path = require('node:path');
const {randomUUID} = require('node:crypto');
const {fileRepository} = require('../src/repository');
const {validateEvent} = require('../src/validation');

const eventInput = () => ({title:'Community walk', date:new Date(Date.now() + 86400000).toISOString(), category:'outdoor', location:'Зайсан', organizer:'Алхалтын клуб', cover:'hiking', capacity:1});

test('event metadata: normalized fields survive validation; invalid metadata is rejected', () => {
  const result = validateEvent({...eventInput(), location:' Зайсан '});
  assert.equal(result.location, 'Зайсан');
  assert.equal(result.capacity, 1);
  for (const extra of [{category:'unknown'}, {cover:'../../private'}, {capacity:0}, {capacity:1.5}, {location:42}, {organizer:''}]) {
    assert.throws(() => validateEvent({...eventInput(), ...extra}), /Invalid/);
  }
});

test('file storage: events and registrations survive reopening without reseeding', async () => {
  const directory = await fs.mkdtemp(path.join(os.tmpdir(), 'social-event-test-'));
  try {
    const filename = path.join(directory, 'events.json');
    const first = await fileRepository(filename, false);
    const event = await first.create(validateEvent(eventInput()));
    const visitor = randomUUID();
    await first.join(event.id, visitor);
    const reopened = await fileRepository(filename, true);
    assert.deepEqual(await reopened.registered(visitor), [event.id]);
    const events = await reopened.list();
    assert.equal(events.length, 1);
    assert.equal(events[0].participants, 1);
    assert.equal(events[0].location, 'Зайсан');
    await reopened.leave(event.id, visitor);
    assert.deepEqual(await reopened.registered(visitor), []);
    assert.equal((await reopened.list())[0].participants, 0);
  } finally {await fs.rm(directory, {recursive:true, force:true});}
});

test('registration: the final seat is assigned once under concurrent requests', async () => {
  const repo = await fileRepository('', false);
  const event = await repo.create(validateEvent(eventInput()));
  const visitors = [randomUUID(),randomUUID()];
  const results = await Promise.allSettled(visitors.map(visitor => repo.join(event.id, visitor)));
  assert.equal(results.filter(result => result.status === 'fulfilled').length, 1);
  const failure = results.find(result => result.status === 'rejected');
  assert.equal(failure.reason.status, 409);
  const winner = results[0].status === 'fulfilled' ? visitors[0] : visitors[1];
  await repo.join(event.id, winner);
  assert.equal((await repo.list())[0].participants, 1);
  await repo.leave(event.id, winner);
  await repo.join(event.id, visitors.find(visitor => visitor !== winner));
  assert.equal((await repo.list())[0].participants, 1);
});

test('registration: missing and past events cannot be joined', async () => {
  const repo = await fileRepository('', false);
  await assert.rejects(repo.join(randomUUID(),randomUUID()), {status:404});
  const event = await repo.create({title:'Past', date:'2020-01-01T00:00:00Z'});
  await assert.rejects(repo.join(event.id,randomUUID()), {status:409});
});

test('file storage: malformed existing files fail instead of erasing data', async () => {
  const directory = await fs.mkdtemp(path.join(os.tmpdir(), 'social-event-test-'));
  try {
    const filename = path.join(directory, 'events.json');
    await fs.writeFile(filename, '{invalid');
    await assert.rejects(fileRepository(filename, true));
    assert.equal(await fs.readFile(filename,'utf8'), '{invalid');
  } finally {await fs.rm(directory, {recursive:true, force:true});}
});
