'use strict';
const browser = globalThis;
const $ = selector => document.querySelector(selector);
const $$ = selector => [...document.querySelectorAll(selector)];
const escapeHTML = value => String(value ?? '').replace(/[&<>"']/g, character => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[character]));
const icon = name => `<svg class="icon" aria-hidden="true"><use href="#i-${name}"/></svg>`;
const categories = [
  {id:'all', label:'Бүгд', icon:'grid'},
  {id:'music', label:'Хөгжим', icon:'music', cover:'concert'},
  {id:'outdoor', label:'Аялал, алхалт', icon:'outdoor', cover:'hiking'},
  {id:'technology', label:'Технологи', icon:'technology', cover:'workshop'},
  {id:'art', label:'Урлаг, соёл', icon:'art', cover:'art'},
  {id:'community', label:'Хамт олон', icon:'community', cover:'coffee'},
  {id:'sport', label:'Спорт', icon:'sport', cover:'running'},
];
function readStorage(key, fallback) {
  try {return JSON.parse(browser.localStorage.getItem(key)) ?? fallback;}
  catch {return fallback;}
}
function writeStorage(key, value) {
  try {browser.localStorage.setItem(key, JSON.stringify(value)); return true;}
  catch {return false;}
}
const storedSaved = readStorage('social-event:saved', []);
let visitor = readStorage('social-event:visitor', '');
if (typeof visitor !== 'string' || !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(visitor)) {
  visitor = browser.crypto.randomUUID();
  writeStorage('social-event:visitor', visitor);
}
const state = {
  events:[], registered:new Set(), saved:new Set(Array.isArray(storedSaved) ? storedSaved.filter(id => typeof id === 'string') : []),
  route:'explore', category:'all', query:'', date:'upcoming', sort:'date', layout:'grid', limit:6,
  loaded:false, error:false, detailId:null, calendarMonth:new Date(new Date().getFullYear(), new Date().getMonth(), 1), calendarDay:null,
};
let toastTimer;
function toast(message) {
  browser.clearTimeout(toastTimer);
  $('#toast').textContent = message;
  $('#toast').hidden = false;
  toastTimer = browser.setTimeout(() => {$('#toast').hidden = true;}, 4200);
}
const messages = {
  'Invalid title':'Ивентийн нэрийг 1–120 тэмдэгтээр оруулна уу.',
  'Invalid date':'Ирээдүйн зөв огноо, цаг сонгоно уу.',
  'Invalid description':'Танилцуулга 1000 тэмдэгтээс хэтрэхгүй байна.',
  'Invalid location':'Байршлаа 180 тэмдэгтэд багтаан оруулна уу.',
  'Invalid organizer':'Зохион байгуулагчийн нэрийг оруулна уу.',
  'Invalid capacity':'Оролцогчийн тоо 1–10000 байна.',
  'Invalid category':'Зөв ангилал сонгоно уу.',
  'Invalid cover':'Нүүр зургаа дахин сонгоно уу.',
  'Event not found':'Энэ ивент олдсонгүй.',
  'Event has ended':'Энэ ивентийн бүртгэл хаагдсан.',
  'Event is full':'Ивентийн суудал дүүрсэн байна.',
};
async function api(route, options = {}) {
  let response;
  try {
    response = await fetch(route, {...options, headers:{'Content-Type':'application/json', 'X-Visitor-Id':visitor, ...options.headers}, signal:browser.AbortSignal.timeout(12000)});
  } catch {throw new Error('Сервертэй холбогдож чадсангүй. Холболтоо шалгаад дахин оролдоно уу.');}
  if (!response.ok) {
    const body = await response.json().catch(() => ({}));
    throw new Error(messages[body.error] || 'Хүсэлтийг гүйцэтгэж чадсангүй. Дахин оролдоно уу.');
  }
  return response.status === 204 ? null : response.json();
}
function categoryOf(event) {return categories.find(category => category.id === event.category) || categories[5];}
function coverOf(event) {
  const covers = categories.map(category => category.cover).filter(Boolean);
  return covers.includes(event.cover) ? event.cover : categoryOf(event).cover;
}
function dateParts(event) {
  const date = new Date(event.date);
  return {day:date.getDate(), month:date.getMonth() + 1,
    full:date.toLocaleDateString('mn-MN', {year:'numeric', month:'long', day:'numeric'}),
    weekday:date.toLocaleDateString('mn-MN', {weekday:'long'}),
    time:date.toLocaleTimeString('mn-MN', {hour:'2-digit', minute:'2-digit', hour12:false})};
}
function localDateKey(date) {return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2,'0')}-${String(date.getDate()).padStart(2,'0')}`;}
function isEnded(event) {return Date.parse(event.date) <= Date.now();}
function visibleEvents() {
  let events = state.events.filter(event => {
    if (state.route === 'saved' && !state.saved.has(event.id)) {return false;}
    if (state.route === 'mine' && !state.registered.has(event.id)) {return false;}
    if (state.category !== 'all' && categoryOf(event).id !== state.category) {return false;}
    const query = state.query.trim().toLocaleLowerCase();
    if (query && ![event.title, event.description, event.location, event.organizer, categoryOf(event).label].join(' ').toLocaleLowerCase().includes(query)) {return false;}
    const date = new Date(event.date);
    const today = new Date();
    if (state.date !== 'all' && date < today) {return false;}
    if (state.date === 'today' && localDateKey(date) !== localDateKey(today)) {return false;}
    if (['week', 'month'].includes(state.date)) {
      const end = new Date(today); end.setDate(end.getDate() + (state.date === 'week' ? 7 : 30));
      if (date > end) {return false;}
    }
    if (state.route === 'calendar' && state.calendarDay && localDateKey(date) !== state.calendarDay) {return false;}
    return true;
  });
  events = events.sort((a,b) => {
    if (state.sort === 'popular') {return (b.participants || 0) - (a.participants || 0) || Date.parse(a.date) - Date.parse(b.date);}
    if (state.sort === 'latest') {return Date.parse(b.createdAt || b.date) - Date.parse(a.createdAt || a.date);}
    return Date.parse(a.date) - Date.parse(b.date);
  });
  return events;
}
function renderCategories() {
  $('#categories').innerHTML = categories.map(category => `<button type="button" class="category ${state.category === category.id ? 'active' : ''}" data-category="${category.id}" aria-pressed="${state.category === category.id}">${icon(category.icon)}${category.label}</button>`).join('');
}
function eventCard(event) {
  const date = dateParts(event);
  const category = categoryOf(event);
  const saved = state.saved.has(event.id);
  const joined = state.registered.has(event.id);
  const organizer = event.organizer || 'Олон нийтийн ивент';
  return `<article class="event-card" data-event-id="${escapeHTML(event.id)}">
    <div class="card-media"><a href="#event/${escapeHTML(event.id)}" tabindex="-1" aria-hidden="true"><img src="/images/${coverOf(event)}.jpg" alt="" loading="lazy"></a><span class="date-badge"><small>${date.month}-Р САР</small><strong>${String(date.day).padStart(2,'0')}</strong></span><button type="button" class="save-button ${saved ? 'saved' : ''}" data-save="${escapeHTML(event.id)}" aria-label="${saved ? 'Хадгалснаас хасах' : 'Ивент хадгалах'}: ${escapeHTML(event.title)}" aria-pressed="${saved}">${icon('bookmark')}</button></div>
    <div class="card-body"><div class="card-meta"><span class="category-tag tag-${category.id}">${category.label}</span><span class="meta-dot">•</span><span>${date.time}</span>${joined ? `<span class="joined-label">${icon('check')}</span>` : ''}</div><h3 class="card-title"><a href="#event/${escapeHTML(event.id)}">${escapeHTML(event.title)}</a></h3><p class="card-location">${icon('pin')}<span>${escapeHTML(event.location || 'Байршлыг зарлана')}</span></p><div class="card-footer"><span class="card-organizer"><span class="organizer-avatar">${escapeHTML(organizer.charAt(0).toUpperCase())}</span><span class="organizer-name">${escapeHTML(organizer)}</span></span><span class="free-label">${isEnded(event) ? 'Дууссан' : event.capacity && event.participants >= event.capacity ? 'Дүүрсэн' : 'Үнэгүй'}</span></div></div>
  </article>`;
}
function renderEvents() {
  if (!state.loaded) {return;}
  const events = visibleEvents();
  const query = state.query.trim();
  $('#results-count').innerHTML = `<strong>${events.length} ивент</strong> ${query ? 'хайлтаар олдлоо' : state.route === 'saved' ? 'хадгалсан байна' : state.route === 'mine' ? 'төлөвлөгөөнд байна' : 'танд хүлээж байна'}`;
  $('#events-grid').classList.toggle('list-view', state.layout === 'list');
  $('#events-grid').innerHTML = events.slice(0, state.limit).map(eventCard).join('');
  $('#empty-state').hidden = events.length > 0;
  if (!events.length) {
    const filtered = query || state.category !== 'all' || state.date !== 'upcoming' || state.calendarDay;
    const title = filtered ? 'Тохирох ивент олдсонгүй' : state.route === 'saved' ? 'Дараагийн дурсамжаа хадгалаарай' : state.route === 'mine' ? 'Таны дараагийн төлөвлөгөө энд байна' : 'Эхний ивентээ хамтдаа эхлүүлье';
    const description = filtered ? 'Өөр түлхүүр үг, ангилал эсвэл хугацаа сонгоод үзээрэй.' : state.route === 'saved' ? 'Ивентийн карт дээрх хадгалах тэмдгийг дарвал энд нэмэгдэнэ.' : state.route === 'mine' ? 'Таалагдсан ивентийнхээ дэлгэрэнгүйг нээгээд оролцоогоо бүртгүүлээрэй.' : 'Шинэ ивент үүсгэж, ижил сонирхолтой хүмүүстэй танилцаарай.';
    $('#empty-state').innerHTML = `${icon(state.route === 'saved' ? 'bookmark' : 'calendar')}<h3>${title}</h3><p>${description}</p><button type="button" class="button button-dark" data-empty-action="${filtered ? 'reset' : 'explore'}">${filtered ? 'Шүүлтүүр цэвэрлэх' : 'Ивентүүдийг нээж үзэх'}</button>`;
  }
  $('#show-more').hidden = events.length <= state.limit;
  $('#demo-note').hidden = state.route !== 'explore' || !events.some(event => event.demo);
  $('#saved-count').textContent = state.events.filter(event => state.saved.has(event.id)).length;
  $('#saved-count').hidden = Number($('#saved-count').textContent) === 0;
  if (state.route === 'calendar') {renderCalendar();}
}
function renderPage() {
  const pages = {
    explore:['ТАВТАЙ МОРИЛ, ШИНЭ ТУРШЛАГА', 'Өөрийн хэмнэлийг олоорой', 'Сонирхлоосоо эхэл. Дараагийн сайхан мөч тань энд бий.'],
    calendar:['ТӨЛӨВЛӨХӨД ХЯЛБАР', 'Сайхан өдрөө төлөвлөе', 'Өдрөө сонгоод, тухайн өдрийн арга хэмжээг үзээрэй.'],
    saved:['ДАРАА НЬ МАРТАХГҮЙ', 'Таны хадгалсан ивентүүд', 'Таалагдсан бүхнээ нэг дор. Хадгалсан жагсаалт энэ хөтөчид хадгалагдана.'],
    mine:['УУЛЗАЛТ ХҮЛЭЭЖ БАЙНА', 'Миний дараагийн дурсамж', 'Энэ хөтөчөөс оролцохоор бүртгүүлсэн арга хэмжээнүүд.'],
  };
  const [kicker, title, description] = pages[state.route];
  $('#section-kicker').textContent = kicker;
  $('#section-title').innerHTML = `${title}<span>.</span>`;
  $('#section-description').textContent = description;
  $('#hero').hidden = state.route !== 'explore';
  $('#section-note').hidden = state.route !== 'explore';
  $('#main').classList.toggle('page-simple', state.route !== 'explore');
  $('#calendar-panel').hidden = state.route !== 'calendar';
  $$('.main-nav a').forEach(link => {link.classList.toggle('active', link.dataset.route === state.route); if (link.dataset.route === state.route) {link.setAttribute('aria-current','page');} else {link.removeAttribute('aria-current');}});
  document.title = `${state.route === 'explore' ? 'Хамтдаа бүтээх дурсамж' : title} — Social Event`;
  renderCategories(); renderEvents();
}
function resetFilters() {
  state.category = 'all'; state.query = ''; state.date = 'upcoming'; state.calendarDay = null; state.limit = 6;
  $('#search').value = ''; $('#date-filter').value = 'upcoming';
  renderCategories(); renderEvents();
}
async function load() {
  try {
    const [events, registered] = await Promise.all([api('/events'), api('/me/registrations')]);
    state.events = events; state.registered = new Set(registered); state.loaded = true; state.error = false;
    renderPage();
    const featured = [...events].filter(event => !isEnded(event)).sort((a,b) => Date.parse(a.date) - Date.parse(b.date))[0];
    $('#hero-feature').hidden = !featured;
    if (featured) {
      $('#hero-feature').dataset.eventId = featured.id;
      $('#feature-title').textContent = featured.title;
      $('#feature-date').textContent = `${dateParts(featured).month}-р сарын ${dateParts(featured).day} · ${dateParts(featured).time}`;
    }
    route();
  } catch (error) {
    state.error = true;
    $('#events-grid').replaceChildren(); $('#empty-state').hidden = false;
    $('#empty-state').innerHTML = `${icon('community')}<h3>Түр холбогдож чадсангүй</h3><p>${escapeHTML(error.message)}</p><button class="button button-dark" type="button" data-retry>Дахин оролдох</button>`;
    $('#results-count').textContent = 'Ивентүүдийг татаж чадсангүй';
  }
}
function openModal(dialog) {
  if (!dialog.open) {dialog.showModal();}
  document.body.classList.add('modal-open');
}
function closeModal(dialog) {dialog.close();}
function route() {
  const hash = browser.location.hash.slice(1) || 'explore';
  if (hash.startsWith('event/')) {
    if (state.loaded) {
      const event = state.events.find(item => item.id === hash.slice(6));
      if (event) {openDetail(event.id);} else {toast('Энэ ивент олдсонгүй.'); browser.history.replaceState(null, '', '#' + state.route);}
    }
    return;
  }
  if ($('#detail-dialog').open) {closeModal($('#detail-dialog'));}
  const next = ['explore','calendar','saved','mine'].includes(hash) ? hash : 'explore';
  if (next !== state.route) {state.route = next; resetFilters(); browser.scrollTo({top:0, behavior:'instant'});}
  renderPage();
  $('.main-nav').classList.remove('open'); $('#menu-toggle').setAttribute('aria-expanded','false');
}
function toggleSave(id) {
  if (state.saved.has(id)) {state.saved.delete(id); toast('Хадгалсан жагсаалтаас хаслаа.');}
  else {state.saved.add(id); toast('Хадгалсан ивентүүдэд нэмлээ.');}
  if (!writeStorage('social-event:saved', [...state.saved])) {toast('Хөтөчийн хадгалалт хаалттай байна. Жагсаалт зөвхөн энэ удаад хадгалагдана.');}
  renderEvents();
  if ($('#detail-dialog').open) {renderDetail();}
}
function openDetail(id) {
  state.detailId = id; renderDetail(); openModal($('#detail-dialog'));
}
function renderDetail() {
  const event = state.events.find(item => item.id === state.detailId);
  if (!event) {return;}
  const date = dateParts(event);
  const category = categoryOf(event);
  const joined = state.registered.has(event.id);
  const full = event.capacity && event.participants >= event.capacity;
  const ended = isEnded(event);
  const saved = state.saved.has(event.id);
  const organizer = event.organizer || 'Олон нийтийн ивент';
  $('#detail-content').innerHTML = `<div class="detail-media"><img src="/images/${coverOf(event)}.jpg" alt="${escapeHTML(category.label)} арга хэмжээний нүүр зураг"><span class="date-badge"><small>${date.month}-Р САР</small><strong>${String(date.day).padStart(2,'0')}</strong></span><button class="icon-button close-dialog" type="button" aria-label="Цонх хаах">${icon('close')}</button></div><div class="detail-body"><div class="detail-heading"><span class="category-tag tag-${category.id}">${category.label}</span><span>Үнэгүй оролцоо</span>${event.demo ? '<span class="demo-label">Жишээ ивент</span>' : ''}</div><h2 class="detail-title">${escapeHTML(event.title)}</h2><div class="detail-layout"><div class="detail-description"><h3>Энэ ивентийн тухай</h3><p>${escapeHTML(event.description || 'Танилцуулга хараахан нэмээгүй байна. Нэгдэхээсээ өмнө огноо, байршилтай танилцаарай.')}</p>${event.demo ? '<p>Энэ бол платформтой танилцах жишээ арга хэмжээ. Бодитоор зохион байгуулагдах нь баталгаажаагүй.</p>' : ''}<div class="organizer-line"><span class="organizer-avatar">${escapeHTML(organizer.charAt(0).toUpperCase())}</span><span><small>ЗОХИОН БАЙГУУЛАГЧ</small>${escapeHTML(organizer)}</span></div></div><aside class="event-facts"><div class="fact">${icon('calendar')}<span>${escapeHTML(date.full)}<small>${escapeHTML(date.weekday)} · ${date.time}</small></span></div><div class="fact">${icon('pin')}<span>${escapeHTML(event.location || 'Байршлыг зарлана')}<small>Уулзах байршил</small></span></div><div class="fact">${icon('community')}<span>${Number(event.participants || 0)}${event.capacity ? ' / ' + event.capacity : ''} оролцогч<small>${event.capacity ? Math.max(0,event.capacity - (event.participants || 0)) + ' суудал боломжтой' : 'Оролцогчийн хязгааргүй'}</small></span></div><button class="button ${joined ? 'button-outline' : 'button-dark'}" id="join-event" type="button" ${!joined && (full || ended) ? 'disabled' : ''}>${joined ? icon('check') : icon('plus')}${joined ? 'Бүртгэлээ цуцлах' : ended ? 'Бүртгэл хаагдсан' : full ? 'Суудал дүүрсэн' : 'Оролцохоор бүртгүүлэх'}</button><p class="registration-note">${joined ? 'Та бүртгүүлсэн байна. Миний ивент хэсгээс үзээрэй.' : 'Бүртгэл энэ хөтөчтэй холбогдоно. Бусад төхөөрөмжид автоматаар шилжихгүй.'}</p></aside></div><div class="detail-actions"><button type="button" class="button button-outline" data-save="${escapeHTML(event.id)}" aria-pressed="${saved}">${icon('bookmark')}${saved ? 'Хадгалсан' : 'Хадгалах'}</button><button type="button" class="button button-outline" id="download-calendar">${icon('calendar')}Календарьт нэмэх</button><button type="button" class="button button-outline" id="share-event">${icon('share')}Холбоос хуулах</button></div></div>`;
}
async function changeRegistration(button) {
  const id = state.detailId;
  const joined = state.registered.has(id);
  button.disabled = true; button.textContent = 'Түр хүлээнэ үү…';
  try {
    await api(`/events/${encodeURIComponent(id)}/registrations`, {method:joined ? 'DELETE' : 'POST'});
    if (joined) {state.registered.delete(id);} else {state.registered.add(id);}
    const event = state.events.find(item => item.id === id);
    event.participants = Math.max(0, (event.participants || 0) + (joined ? -1 : 1));
    renderEvents(); renderDetail();
    toast(joined ? 'Оролцооны бүртгэлийг цуцаллаа.' : 'Амжилттай бүртгүүллээ. Миний ивент хэсэгт нэмэгдлээ.');
  } catch (error) {renderDetail(); toast(error.message);}
}
function downloadCalendar() {
  const event = state.events.find(item => item.id === state.detailId);
  if (!event) {return;}
  const stamp = value => new Date(value).toISOString().replace(/[-:]/g,'').split('.')[0] + 'Z';
  const escaped = value => String(value || '').replace(/\\/g,'\\\\').replace(/\r?\n/g,'\\n').replace(/,/g,'\\,').replace(/;/g,'\\;');
  const lines = ['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Social Event//MN','CALSCALE:GREGORIAN','BEGIN:VEVENT',`UID:${event.id}@socialevent.local`,`DTSTAMP:${stamp(Date.now())}`,`DTSTART:${stamp(event.date)}`,`DTEND:${stamp(Date.parse(event.date) + 3600000)}`,`SUMMARY:${escaped(event.title)}`,`DESCRIPTION:${escaped(event.description)}`,`LOCATION:${escaped(event.location)}`,'END:VEVENT','END:VCALENDAR',''];
  const url = browser.URL.createObjectURL(new browser.Blob([lines.join('\r\n')], {type:'text/calendar;charset=utf-8'}));
  const anchor = document.createElement('a'); anchor.href = url; anchor.download = 'social-event.ics'; anchor.click();
  browser.setTimeout(() => browser.URL.revokeObjectURL(url), 1000);
  toast('Календарийн файл татагдлаа. Үргэлжлэх хугацааг 1 цагаар төлөвлөв.');
}
function renderCalendar() {
  const month = state.calendarMonth;
  const year = month.getFullYear(); const monthIndex = month.getMonth();
  const start = (new Date(year,monthIndex,1).getDay() + 6) % 7;
  const days = new Date(year,monthIndex + 1,0).getDate();
  const today = localDateKey(new Date());
  const entries = state.events.filter(event => state.category === 'all' || categoryOf(event).id === state.category);
  const cells = Array.from({length:start}, () => '<div></div>');
  for (let day = 1; day <= days; day++) {
    const key = localDateKey(new Date(year,monthIndex,day));
    const events = entries.filter(event => localDateKey(new Date(event.date)) === key);
    cells.push(`<button type="button" class="calendar-day ${key === today ? 'today' : ''} ${key === state.calendarDay ? 'selected' : ''}" data-day="${key}" aria-label="${monthIndex + 1}-р сарын ${day}, ${events.length} ивент" aria-pressed="${key === state.calendarDay}"><span class="day-number">${day}</span>${events.slice(0,2).map(event => `<span class="calendar-event">${escapeHTML(event.title)}</span>`).join('')}${events.length > 2 ? `<span class="calendar-event">+${events.length - 2}</span>` : ''}</button>`);
  }
  $('#calendar-panel').innerHTML = `<div class="calendar-heading"><h3>${year} оны ${monthIndex + 1}-р сар</h3><div class="calendar-controls"><button type="button" data-month="-1" aria-label="Өмнөх сар">‹</button><button type="button" data-month="0">Өнөөдөр</button><button type="button" data-month="1" aria-label="Дараагийн сар">›</button></div></div><div class="calendar-weekdays">${['Да','Мя','Лх','Пү','Ба','Бя','Ня'].map(day => `<span>${day}</span>`).join('')}</div><div class="calendar-days">${cells.join('')}</div>${state.calendarDay ? '<button type="button" class="calendar-clear" data-clear-day>Бүх өдрийг харах</button>' : ''}`;
}
function openCreate() {
  const date = new Date(Date.now() + 60000);
  const local = new Date(date.getTime() - date.getTimezoneOffset() * 60000).toISOString().slice(0,16);
  $('#event-form [name=date]').min = local;
  $('#form-error').hidden = true;
  openModal($('#create-dialog'));
}
$('#cover-picker').innerHTML = categories.filter(category => category.cover).map((category,index) => `<label class="cover-option"><img src="/images/${category.cover}.jpg" alt="${category.label}"><input type="radio" name="cover" value="${category.cover}" form="event-form" aria-label="${category.label} нүүр зураг" ${index === 4 ? 'checked' : ''}></label>`).join('');
$('#event-form').addEventListener('submit', async event => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = $('#create-submit');
  $('#form-error').hidden = true;
  const data = Object.fromEntries(new FormData(form));
  const date = new Date(data.date);
  if (!Number.isFinite(date.getTime()) || date.getTime() <= Date.now()) {
    $('#form-error').textContent = messages['Invalid date']; $('#form-error').hidden = false; return;
  }
  data.date = date.toISOString(); data.capacity = Number(data.capacity);
  button.disabled = true; button.textContent = 'Нийтэлж байна…';
  try {
    const created = await api('/events', {method:'POST', body:JSON.stringify(data)});
    state.events.push(created); state.loaded = true;
    form.reset(); $('#description-count').textContent = '0 / 1000';
    closeModal($('#create-dialog')); resetFilters();
    toast('Таны ивент амжилттай нийтлэгдлээ!');
    browser.location.hash = 'event/' + created.id;
  } catch (error) {$('#form-error').textContent = error.message; $('#form-error').hidden = false;}
  finally {button.disabled = false; button.innerHTML = icon('plus') + 'Ивент нийтлэх';}
});
$('#event-form [name=description]').addEventListener('input', event => {$('#description-count').textContent = `${event.target.value.length} / 1000`;});
$('#event-form [name=category]').addEventListener('change', event => {
  const cover = categoryOf({category:event.target.value}).cover;
  const input = $(`#cover-picker input[value="${cover}"]`); if (input) {input.checked = true;}
});
const info = {
  about:['Бодитоор холбогдох орон зай', '<p>Social Event бол ижил сонирхолтой хүмүүсийг нэгтгэх арга хэмжээг олж, хамтдаа дурсамж бүтээх орон зай.</p><p>Хөгжим, аялал, технологи, урлаг, спорт — өөрт тохирох ивентээ хайж, хадгалж, оролцоогоо бүртгүүлээрэй. Эсвэл өөрийн уулзалтыг үүсгэж, шинэ хүрээллээ эхлүүлээрэй.</p><p>«Жишээ ивент» тэмдэглэгээтэй арга хэмжээнүүд нь платформтой танилцах зориулалттай.</p>'],
  help:['Танд юугаар туслах вэ?', '<details open><summary>Ивентэд хэрхэн оролцох вэ?</summary><p>Ивентийн нэр дээр дарж дэлгэрэнгүйг нээгээд «Оролцохоор бүртгүүлэх» дарна. Бүртгэл «Миний ивент» хэсэгт харагдана. Энэ нь энэ хөтөчтэй холбогдсон бүртгэл юм.</p></details><details><summary>Бүртгэлээ цуцалж болох уу?</summary><p>«Миний ивент» хэсгээс ивентээ нээгээд «Бүртгэлээ цуцлах» дарна. Таны эзэлсэн суудал чөлөөлөгдөнө.</p></details><details><summary>Ивент хэрхэн үүсгэх вэ?</summary><p>«Ивент үүсгэх» товчоор нэр, ирээдүйн огноо, байршил, зохион байгуулагч, оролцогчийн хязгаараа оруулна. Нийтэлсний дараа ивент бүх хэрэглэгчид харагдана.</p></details><details><summary>Календарьтаа хэрхэн нэмэх вэ?</summary><p>Ивентийн дэлгэрэнгүй дэх «Календарьт нэмэх» товч .ics файл татна. Өөрийн календарь аппд нээж оруулна. Үргэлжлэх хугацааг 1 цагаар урьдчилан тооцсон тул шаардлагатай бол засаарай.</p></details>'],
  privacy:['Таны мэдээлэл, таны мэдэлд', '<p>Энэ хувилбар нэр, имэйл, нууц үг асуухгүй. Оролцооны бүртгэлийг энэ хөтөчийн санамсаргүй таних түлхүүртэй холбож серверт хадгална.</p><p>Хадгалсан ивентүүдийн жагсаалт, таних түлхүүр энэ хөтөчид хадгалагдана. Хөтөчийн өгөгдлөө цэвэрлэвэл хуучин бүртгэлээ удирдах боломжгүй болно. Өөр төхөөрөмжид автоматаар шилжихгүй.</p><p>Нийтэлсэн ивентийн нэр, танилцуулга, байршил, зохион байгуулагчийн нэр нийтэд харагдана. Хувийн эмзэг мэдээлэл оруулахгүй байна уу. Ивентийн дэлгэрэнгүйд зөвхөн нийт оролцогчийн тоог харуулна.</p>'],
};
document.addEventListener('click', event => {
  const target = event.target.closest('button');
  if (!target) {return;}
  if (target.matches('.create-trigger')) {openCreate();}
  if (target.matches('.close-dialog')) {closeModal(target.closest('dialog'));}
  if (target.dataset.category) {state.category = target.dataset.category; state.limit = 6; renderCategories(); renderEvents();}
  if (target.dataset.save) {toggleSave(target.dataset.save);}
  if (target.id === 'hero-feature') {browser.location.hash = 'event/' + target.dataset.eventId;}
  if (target.id === 'explore-button') {$('#discover').scrollIntoView({behavior:'smooth'}); $('#search').focus({preventScroll:true});}
  if (target.id === 'show-more') {state.limit += 6; renderEvents();}
  if (target.dataset.emptyAction === 'reset') {resetFilters();}
  if (target.dataset.emptyAction === 'explore') {if (state.route === 'explore') {openCreate();} else {browser.location.hash = 'explore';}}
  if (target.hasAttribute('data-retry')) {load();}
  if (target.id === 'join-event') {changeRegistration(target);}
  if (target.id === 'download-calendar') {downloadCalendar();}
  if (target.id === 'share-event') {
    const url = new browser.URL('#event/' + state.detailId, browser.location.href).href;
    if (browser.navigator.clipboard) {browser.navigator.clipboard.writeText(url).then(() => toast('Ивентийн холбоосыг хууллаа.')).catch(() => toast('Хөтөчийн хаягийн мөрөөс холбоосоо хуулна уу.'));}
    else {toast('Хөтөчийн хаягийн мөрөөс холбоосоо хуулна уу.');}
  }
  if (target.dataset.info) {
    const [title, content] = info[target.dataset.info];
    $('#info-title').textContent = title; $('#info-content').innerHTML = content; openModal($('#info-dialog'));
  }
  if (target.hasAttribute('data-month')) {
    const step = Number(target.dataset.month);
    state.calendarMonth = step === 0 ? new Date(new Date().getFullYear(),new Date().getMonth(),1) : new Date(state.calendarMonth.getFullYear(),state.calendarMonth.getMonth() + step,1);
    state.calendarDay = null; renderEvents();
  }
  if (target.dataset.day) {state.calendarDay = state.calendarDay === target.dataset.day ? null : target.dataset.day; state.limit = 6; renderEvents();}
  if (target.hasAttribute('data-clear-day')) {state.calendarDay = null; renderEvents();}
});
$('#search').addEventListener('input', event => {state.query = event.target.value; state.limit = 6; renderEvents();});
$('#date-filter').addEventListener('change', event => {state.date = event.target.value; state.limit = 6; renderEvents();});
$('#sort').addEventListener('change', event => {state.sort = event.target.value; renderEvents();});
for (const layout of ['grid','list']) {
  $(`#${layout}-view`).addEventListener('click', () => {
    state.layout = layout;
    for (const option of ['grid','list']) {$(`#${option}-view`).classList.toggle('selected', option === layout); $(`#${option}-view`).setAttribute('aria-pressed', String(option === layout));}
    renderEvents();
  });
}
$('#menu-toggle').addEventListener('click', () => {const open = $('.main-nav').classList.toggle('open'); $('#menu-toggle').setAttribute('aria-expanded',String(open));});
$$('dialog').forEach(dialog => {
  dialog.addEventListener('click', event => {
    if (event.target === dialog) {const rect = dialog.getBoundingClientRect(); if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) {closeModal(dialog);}}
  });
  dialog.addEventListener('close', () => {
    if (!$$('dialog').some(item => item.open)) {document.body.classList.remove('modal-open');}
    if (dialog.id === 'detail-dialog' && browser.location.hash.startsWith('#event/')) {browser.history.replaceState(null,'','#' + state.route);}
  });
});
document.addEventListener('keydown', event => {
  if (event.key === '/' && !['INPUT','TEXTAREA','SELECT'].includes(event.target.tagName) && !event.target.isContentEditable && !$$('dialog').some(dialog => dialog.open)) {
    event.preventDefault(); $('#search').focus();
  }
});
browser.addEventListener('hashchange', route);
browser.addEventListener('storage', event => {
  if (event.key === 'social-event:saved') {const values = readStorage('social-event:saved', []); state.saved = new Set(Array.isArray(values) ? values : []); renderEvents();}
});
$('#year').textContent = new Date().getFullYear();
renderPage(); load();
