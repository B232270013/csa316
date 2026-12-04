const fs = require('node:fs/promises');
const path = require('node:path');
const {randomUUID} = require('node:crypto');
const {catalogue} = require('./catalogue');

class HttpError extends Error {
  constructor(status, message) {super(message); this.status = status;}
}
function checkRegistration(event, registrations) {
  if (!event) {throw new HttpError(404, 'Event not found');}
  if (Date.parse(event.date) <= Date.now()) {throw new HttpError(409, 'Event has ended');}
  if (event.capacity && registrations.length >= event.capacity) {throw new HttpError(409, 'Event is full');}
}
async function fileRepository(filename, seed = true) {
  let state = {events:seed ? catalogue() : [], registrations:[]};
  if (filename) {
    try {
      state = JSON.parse(await fs.readFile(filename, 'utf8'));
      if (!Array.isArray(state.events) || !Array.isArray(state.registrations)) {throw new Error('Invalid event data file');}
    } catch (error) {if (error.code !== 'ENOENT') {throw error;}}
  }
  async function save(next) {
    if (!filename) {return;}
    await fs.mkdir(path.dirname(filename), {recursive:true});
    const temporary = filename + '.' + randomUUID() + '.tmp';
    try {await fs.writeFile(temporary, JSON.stringify(next, null, 2)); await fs.rename(temporary, filename);}
    finally {await fs.unlink(temporary).catch(error => {if (error.code !== 'ENOENT') {throw error;}});}
  }
  await save(state);
  let pending = Promise.resolve();
  function mutate(action) {
    const operation = pending.then(async () => {
      const next = JSON.parse(JSON.stringify(state));
      const result = action(next);
      await save(next);
      state = next;
      return result;
    });
    pending = operation.catch(() => {});
    return operation;
  }
  return {
    async list() {return state.events.map(event => ({...event, participants:state.registrations.filter(r => r.eventId === event.id).length}));},
    async create(event) {return mutate(next => {const item = {id:randomUUID(), createdAt:new Date().toISOString(), ...event}; next.events.push(item); return {...item, participants:0};});},
    async registered(visitor) {return state.registrations.filter(r => r.visitor === visitor).map(r => r.eventId);},
    async join(eventId, visitor) {
      return mutate(next => {
        const existing = next.registrations.find(r => r.eventId === eventId && r.visitor === visitor);
        if (existing) {return existing;}
        checkRegistration(next.events.find(e => e.id === eventId), next.registrations.filter(r => r.eventId === eventId));
        const entry = {eventId, visitor}; next.registrations.push(entry); return entry;
      });
    },
    async leave(eventId, visitor) {return mutate(next => {next.registrations = next.registrations.filter(r => r.eventId !== eventId || r.visitor !== visitor);});},
  };
}
async function postgresRepository(pool, seed = true) {
  await pool.query('CREATE TABLE IF NOT EXISTS events(id uuid PRIMARY KEY,title varchar(120) NOT NULL,description text,date timestamptz NOT NULL)');
  await pool.query("ALTER TABLE events ADD COLUMN IF NOT EXISTS details jsonb NOT NULL DEFAULT '{}'::jsonb");
  await pool.query('CREATE TABLE IF NOT EXISTS registrations(event_id uuid REFERENCES events(id) ON DELETE CASCADE, visitor uuid NOT NULL, PRIMARY KEY(event_id,visitor))');
  async function insert(event) {
    const {id = randomUUID(), title, description, date, ...details} = {createdAt:new Date().toISOString(), ...event};
    await pool.query('INSERT INTO events(id,title,description,date,details) VALUES($1,$2,$3,$4,$5) ON CONFLICT(id) DO NOTHING', [id,title,description,date,JSON.stringify(details)]);
    return {id,title,description,date,...details,participants:0};
  }
  if (seed && Number((await pool.query('SELECT COUNT(*) FROM events')).rows[0].count) === 0) {
    for (const event of catalogue()) {await insert(event);}
  }
  return {
    async create(event) {return insert(event);},
    async list() {
      return (await pool.query('SELECT e.*, (SELECT COUNT(*)::int FROM registrations r WHERE r.event_id=e.id) AS participants FROM events e ORDER BY date')).rows
        .map(({details, ...event}) => ({...details, ...event}));
    },
    async registered(visitor) {return (await pool.query('SELECT event_id FROM registrations WHERE visitor=$1', [visitor])).rows.map(row => row.event_id);},
    async join(eventId, visitor) {
      const client = await pool.connect();
      try {
        await client.query('BEGIN');
        const event = (await client.query('SELECT * FROM events WHERE id=$1 FOR UPDATE', [eventId])).rows[0];
        if (!event) {throw new HttpError(404, 'Event not found');}
        const registrations = (await client.query('SELECT visitor FROM registrations WHERE event_id=$1', [eventId])).rows;
        if (!registrations.some(r => r.visitor === visitor)) {
          checkRegistration({...event, ...event.details}, registrations);
          await client.query('INSERT INTO registrations(event_id,visitor) VALUES($1,$2)', [eventId,visitor]);
        }
        await client.query('COMMIT');
        return {eventId,visitor};
      } catch (error) {await client.query('ROLLBACK'); throw error;}
      finally {client.release();}
    },
    async leave(eventId, visitor) {await pool.query('DELETE FROM registrations WHERE event_id=$1 AND visitor=$2', [eventId,visitor]);},
  };
}
module.exports = {fileRepository, postgresRepository, HttpError};
