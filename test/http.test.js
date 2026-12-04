const {test, before, after} = require('node:test');
const assert = require('node:assert/strict');
const {spawn} = require('node:child_process');
const {once} = require('node:events');
const {resolve} = require('node:path');
let child;
let base;

before(async () => {
  const root = resolve(__dirname, '..');
  await new Promise((ready, reject) => {
    child = spawn(process.execPath, ['src/server.js'], {
      cwd:root, env:{PORT:'0', HOST:'127.0.0.1', DATABASE_URL:'', NODE_ENV:'test'},
      stdio:['ignore','pipe','pipe'],
    });
    let stdout = '';
    let stderr = '';
    const timeout = setTimeout(() => {child.kill(); reject(new Error('Server startup timeout: '+stderr));}, 10000);
    const fail = error => {clearTimeout(timeout); reject(error);};
    child.stderr.on('data', chunk => {stderr += chunk.toString();});
    child.once('error', fail);
    child.once('exit', code => {if (!base) {fail(new Error('Server exited '+code+': '+stderr));}});
    child.stdout.on('data', chunk => {
      stdout += chunk.toString();
      const match = stdout.match(/"event":"listening","port":(\d+)/);
      if (match) {
        base = 'http://127.0.0.1:'+match[1];
        clearTimeout(timeout);
        ready();
      }
    });
  });
});

after(async () => {
  if (child && !child.killed && child.exitCode === null && child.signalCode === null) {
    const stopped = once(child, 'exit');
    child.kill('SIGTERM');
    await stopped;
  }
});

const request = (route, options={}) => fetch(base+route, {...options, signal:AbortSignal.timeout(5000)});
const post = input => request('/events', {method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify(input)});

test('HTTP: a valid event is created and appears in the list', async () => {
  const response = await post({title:'API integration', date:'2030-06-01T10:00:00Z'});
  assert.equal(response.status, 201);
  const event = await response.json();
  const listed = await (await request('/events')).json();
  assert.ok(listed.some(item => item.id === event.id));
});

test('HTTP: impossible calendar dates return 400 and do not write an event', async () => {
  const before = await (await request('/events')).json();
  const response = await post({title:'Invalid calendar', date:'2030-02-30T10:00:00Z'});
  assert.equal(response.status, 400);
  assert.equal((await response.json()).error, 'Invalid date');
  const after = await (await request('/events')).json();
  assert.equal(after.length, before.length);
});

test('HTTP: overlong descriptions return 400 rather than a server error', async () => {
  const response = await post({title:'Invalid description', date:'2030-06-01T10:00:00Z', description:'x'.repeat(1001)});
  assert.equal(response.status, 400);
  assert.equal((await response.json()).error, 'Invalid description');
});

test('HTTP: oversized JSON returns 413 and does not write an event', async () => {
  const before = await (await request('/events')).json();
  const response = await post({title:'Oversized body', date:'2030-06-01T10:00:00Z', description:'x'.repeat(17000)});
  assert.equal(response.status, 413);
  assert.deepEqual(await response.json(), {error:'Request failed'});
  assert.deepEqual(await (await request('/events')).json(), before);
});

test('HTTP: malformed JSON returns 400 and the server remains available', async () => {
  const response = await request('/events', {
    method:'POST', headers:{'Content-Type':'application/json'}, body:'{"title":',
  });
  assert.equal(response.status, 400);
  assert.deepEqual(await response.json(), {error:'Request failed'});
  assert.equal((await request('/health')).status, 200);
});

test('HTTP: registration enforces capacity, isolates visitors, and supports cancellation', async () => {
  const {randomUUID} = require('node:crypto');
  const created = await (await post({title:'One seat', date:'2030-06-01T10:00:00Z', category:'community', location:'Улаанбаатар', capacity:1})).json();
  const first = randomUUID();
  const second = randomUUID();
  const register = visitor => request(`/events/${created.id}/registrations`, {method:'POST', headers:{'X-Visitor-Id':visitor}});
  assert.equal((await register(first)).status, 201);
  assert.equal((await register(first)).status, 201);
  assert.equal((await register(second)).status, 409);
  assert.deepEqual(await (await request('/me/registrations', {headers:{'X-Visitor-Id':second}})).json(), []);
  assert.deepEqual(await (await request('/me/registrations', {headers:{'X-Visitor-Id':first}})).json(), [created.id]);
  assert.equal((await request(`/events/${created.id}/registrations`, {method:'DELETE', headers:{'X-Visitor-Id':first}})).status, 204);
  assert.equal((await register(second)).status, 201);
  const events = await (await request('/events')).json();
  assert.equal(events.find(event => event.id === created.id).participants, 1);
  assert.ok(events.every(event => !('visitor' in event)));
});

test('HTTP: registration rejects missing visitor identifiers and unknown events', async () => {
  const {randomUUID} = require('node:crypto');
  assert.equal((await request('/me/registrations')).status, 400);
  assert.equal((await request('/events/invalid/registrations', {method:'POST'})).status, 404);
  assert.equal((await request(`/events/${randomUUID()}/registrations`, {method:'POST', headers:{'X-Visitor-Id':randomUUID()}})).status, 404);
});
