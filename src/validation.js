class ValidationError extends Error {
  constructor(message) {
    super(message);
    this.name = 'ValidationError';
  }
}

function parseISODate(value) {
  // Extended ISO date, or a date-time with an explicit Z / UTC offset.
  const pattern = /^(\d{4})-(\d{2})-(\d{2})(?:T(?:[01]\d|2[0-3]):[0-5]\d(?::[0-5]\d(?:\.\d{1,3})?)?(?:Z|[+-](?:[01]\d|2[0-3]):[0-5]\d))?$/;
  const parts = typeof value === 'string' ? pattern.exec(value) : null;
  if (!parts) {
    throw new ValidationError('Invalid date');
  }
  const [year, month, day] = parts.slice(1, 4).map(Number);
  const calendar = new Date(0);
  calendar.setUTCFullYear(year, month - 1, day);
  if (calendar.getUTCFullYear() !== year || calendar.getUTCMonth() !== month - 1 || calendar.getUTCDate() !== day) {
    throw new ValidationError('Invalid date');
  }
  const milliseconds = Date.parse(value);
  if (!Number.isFinite(milliseconds)) {
    throw new ValidationError('Invalid date');
  }
  return milliseconds;
}

function validateEvent(input, now = Date.now()) {
  if (!input || typeof input !== 'object' || Array.isArray(input) || typeof input.title !== 'string') {
    throw new ValidationError('Invalid title');
  }
  const title = input.title.trim();
  if (!title || title.length > 120) {
    throw new ValidationError('Invalid title');
  }
  if (input.description !== undefined && typeof input.description !== 'string') {
    throw new ValidationError('Invalid description');
  }
  const description = input.description ?? '';
  if (description.length > 1000) {
    throw new ValidationError('Invalid description');
  }
  const milliseconds = parseISODate(input.date);
  if (milliseconds <= now) {
    throw new ValidationError('Invalid date');
  }
  const event = {title, description, date:new Date(milliseconds).toISOString()};
  const categories = ['music', 'outdoor', 'technology', 'art', 'community', 'sport'];
  for (const [key, limit] of [['location', 180], ['organizer', 80]]) {
    if (input[key] !== undefined) {
      if (typeof input[key] !== 'string' || !input[key].trim() || input[key].trim().length > limit) {
        throw new ValidationError('Invalid ' + key);
      }
      event[key] = input[key].trim();
    }
  }
  if (input.category !== undefined) {
    if (!categories.includes(input.category)) {throw new ValidationError('Invalid category');}
    event.category = input.category;
  }
  if (input.cover !== undefined) {
    if (!['concert', 'hiking', 'workshop', 'art', 'coffee', 'running'].includes(input.cover)) {throw new ValidationError('Invalid cover');}
    event.cover = input.cover;
  }
  if (input.capacity !== undefined) {
    if (!Number.isInteger(input.capacity) || input.capacity < 1 || input.capacity > 10000) {throw new ValidationError('Invalid capacity');}
    event.capacity = input.capacity;
  }
  return event;
}

async function createEvent(repo, input, now) {
  return repo.create(validateEvent(input, now));
}

module.exports = {ValidationError, validateEvent, createEvent};
