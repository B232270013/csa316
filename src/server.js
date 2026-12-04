const express = require('express');
const {Pool} = require('pg');
const path = require('node:path');
const prom = require('prom-client');
const {createEvent, ValidationError} = require('./validation');
const {fileRepository, postgresRepository, HttpError} = require('./repository');
const app = express();
let repo;
const requests = new prom.Counter({name:'http_requests_total',help:'HTTP requests'});
const duration = new prom.Histogram({name:'http_request_duration_seconds',help:'HTTP duration'});
app.use(express.json({limit:'16kb'}));
app.use((req,res,next) => {
  if (req.path === '/metrics') {return next();}
  const end = duration.startTimer();
  res.on('finish', () => {requests.inc(); end();}); next();
});
app.use(express.static(path.join(__dirname, '../public')));
app.get('/health', (req,res) => res.json({status:'ok'}));
app.get('/metrics', async(req,res,next) => {
  try {res.set('Content-Type',prom.register.contentType); res.send(await prom.register.metrics());}
  catch (error) {next(error);}
});
app.get('/events', async(req,res,next) => {
  try {res.json(await repo.list());} catch (error) {next(error);}
});
app.post('/events', async(req,res,next) => {
  try {res.status(201).json(await createEvent(repo,req.body));} catch (error) {next(error);}
});
const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
function visitor(req) {
  const token = req.get('X-Visitor-Id');
  if (!token || !uuid.test(token)) {throw new HttpError(400, 'Invalid visitor');}
  return token;
}
app.get('/me/registrations', async(req,res,next) => {
  try {res.json(await repo.registered(visitor(req)));} catch (error) {next(error);}
});
app.post('/events/:id/registrations', async(req,res,next) => {
  try {
    if (!uuid.test(req.params.id)) {throw new HttpError(404, 'Event not found');}
    await repo.join(req.params.id, visitor(req)); res.status(201).json({eventId:req.params.id});
  } catch (error) {next(error);}
});
app.delete('/events/:id/registrations', async(req,res,next) => {
  try {
    if (!uuid.test(req.params.id)) {throw new HttpError(404, 'Event not found');}
    await repo.leave(req.params.id, visitor(req)); res.status(204).end();
  } catch (error) {next(error);}
});
app.use((err,req,res,next) => {
  if (res.headersSent) {return next(err);}
  const status = err instanceof ValidationError ? 400 :
    Number.isInteger(err.status) && err.status >= 400 && err.status < 500 ? err.status : 500;
  res.status(status).json({error:err instanceof ValidationError || err instanceof HttpError ? err.message : 'Request failed'});
});
async function start() {
  const test = process.env.NODE_ENV === 'test';
  const seed = !test && process.env.SEED_DEMO !== 'false';
  repo = process.env.DATABASE_URL ?
    await postgresRepository(new Pool({connectionString:process.env.DATABASE_URL}), seed) :
    await fileRepository(process.env.DATA_FILE ?? (test ? '' : path.join(__dirname, '../data/events.json')), seed);
  const server = app.listen(Number(process.env.PORT ?? 3000), process.env.HOST || '0.0.0.0', () => {
    console.log(JSON.stringify({event:'listening',port:server.address().port}));
  });
}
start().catch(error => {console.error(error); process.exit(1);});
