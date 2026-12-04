// Real Chromium verification against an isolated, file-backed Express subprocess.
const {chromium} = require('playwright');
const assert = require('node:assert/strict');
const {spawn} = require('node:child_process');
const {once} = require('node:events');
const fs = require('node:fs/promises');
const os = require('node:os');
const path = require('node:path');

(async () => {
  const directory = await fs.mkdtemp(path.join(os.tmpdir(), 'social-event-ui-'));
  let child;
  let browser;
  const checks = [];
  const screenshots = path.resolve('audit');
  try {
    const base = await new Promise((resolve,reject) => {
      child = spawn(process.execPath, ['src/server.js'], {
        cwd:path.resolve(__dirname,'..'),
        env:{...process.env, PORT:'0', HOST:'127.0.0.1', DATABASE_URL:'', DATA_FILE:path.join(directory,'events.json'), SEED_DEMO:'true', NODE_ENV:'development'},
        stdio:['ignore','pipe','pipe'],
      });
      let output = ''; let errors = '';
      const timeout = setTimeout(() => reject(new Error('Server timeout: ' + errors)),10000);
      child.stderr.on('data', chunk => {errors += chunk;});
      child.once('error', error => {clearTimeout(timeout); reject(error);});
      child.once('exit', code => {clearTimeout(timeout); reject(new Error('Server exited ' + code + ': ' + errors));});
      child.stdout.on('data', chunk => {
        output += chunk;
        const match = output.match(/"event":"listening","port":(\d+)/);
        if (match) {clearTimeout(timeout); resolve('http://127.0.0.1:' + match[1]);}
      });
    });
    browser = await chromium.launch({headless:true, ...(process.env.SCREENSHOT_BROWSER ? {executablePath:process.env.SCREENSHOT_BROWSER} : {})});
    const context = await browser.newContext({viewport:{width:1440,height:1000}, locale:'mn-MN'});
    const page = await context.newPage();
    async function eventCount(expected) {
      await page.waitForFunction(count => globalThis.document.querySelectorAll('.event-card').length === count, expected);
      assert.equal(await page.locator('.event-card').count(), expected);
    }
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.goto(base, {waitUntil:'networkidle'});
    await page.waitForSelector('.event-card');
    await page.evaluate(() => globalThis.document.fonts.ready);
    assert.equal(await page.locator('.event-card').count(),6);
    assert.ok(await page.locator('#hero').isVisible());
    assert.equal(await page.locator('img').evaluateAll(images => images.filter(image => !image.complete || image.naturalWidth === 0).length),0);
    await fs.mkdir(screenshots,{recursive:true});
    await page.screenshot({path:path.join(screenshots,'interface-desktop.png'),fullPage:true});
    await page.setViewportSize({width:390,height:844});
    await page.screenshot({path:path.join(screenshots,'interface-mobile.png'),fullPage:true});
    await page.setViewportSize({width:1440,height:1000});
    checks.push('Desktop: all 6 events and local images render, hero and navigation visible');

    await page.locator('[data-category="outdoor"]').click();
    assert.equal(await page.locator('.event-card').count(),1);
    await page.locator('[data-category="all"]').click();
    await page.locator('#search').fill('Coffee');
    assert.equal(await page.locator('.event-card').count(),2);
    await page.locator('#search').fill('no-event-found-123');
    assert.ok(await page.locator('#empty-state').isVisible());
    await page.locator('[data-empty-action="reset"]').click();
    assert.equal(await page.locator('.event-card').count(),6);
    await page.locator('#date-filter').selectOption('today');
    assert.equal(await page.locator('.event-card').count(),0);
    await page.locator('[data-empty-action="reset"]').click();
    await page.locator('#list-view').click();
    assert.ok(await page.locator('#events-grid').evaluate(node => node.classList.contains('list-view')));
    await page.locator('#grid-view').click();
    checks.push('Search, category/date filters, empty state reset, and grid/list toggle work');

    await page.locator('.save-button').first().click();
    await page.locator('.main-nav [data-route="saved"]').click();
    await eventCount(1);
    await page.reload({waitUntil:'networkidle'});
    await page.waitForSelector('.event-card');
    assert.equal(await page.locator('.event-card').count(),1);
    await page.locator('.card-title a').click();
    await page.locator('#join-event').click();
    await page.waitForFunction(() => globalThis.document.querySelector('#join-event')?.textContent.includes('цуцлах'));
    await page.locator('#detail-dialog .close-dialog').click();
    await page.locator('.main-nav [data-route="mine"]').click();
    await eventCount(1);
    await page.locator('.card-title a').click();
    const download = page.waitForEvent('download');
    await page.locator('#download-calendar').click();
    assert.equal((await download).suggestedFilename(),'social-event.ics');
    await page.locator('#join-event').click();
    await page.waitForFunction(() => globalThis.document.querySelector('#join-event')?.textContent.includes('Оролцохоор'));
    await page.locator('#detail-dialog .close-dialog').click();
    await eventCount(0);
    checks.push('Saved events survive reload; registration, My events, cancellation and ICS export work');

    await page.locator('.main-nav [data-route="calendar"]').click();
    await page.locator('#calendar-panel').waitFor({state:'visible'});
    await page.locator('.calendar-day').filter({has:page.locator('.calendar-event')}).first().click();
    assert.ok(await page.locator('.event-card').count() >= 1);
    await page.locator('[data-clear-day]').click();
    const month = await page.locator('.calendar-heading h3').textContent();
    await page.locator('[data-month="1"]').click();
    assert.notEqual(await page.locator('.calendar-heading h3').textContent(),month);
    await page.locator('[data-month="0"]').click();
    checks.push('Calendar: month navigation and event-day filters work');

    await page.locator('.main-nav [data-route="explore"]').click();
    await page.locator('.site-header .create-trigger').click();
    const title = 'Шинэ уулзалт <img src=x onerror=alert(1)>';
    await page.locator('[name="title"]').fill(title);
    await page.locator('[name="category"]').selectOption('technology');
    const future = new Date(Date.now()+3*86400000);
    await page.locator('[name="date"]').fill(new Date(future.getTime()-future.getTimezoneOffset()*60000).toISOString().slice(0,16));
    await page.locator('[name="location"]').fill('Улаанбаатар · Test studio');
    await page.locator('[name="organizer"]').fill('UI test host');
    await page.locator('[name="capacity"]').fill('12');
    await page.locator('#event-form [name="description"]').fill('Туршилтын уулзалтын дэлгэрэнгүй.');
    await page.locator('#create-submit').click();
    await page.waitForSelector('#detail-dialog[open]');
    assert.equal(await page.locator('.detail-title').textContent(),title);
    assert.equal(await page.locator('.detail-title img').count(),0);
    assert.ok((await page.locator('.event-facts').textContent()).includes('12'));
    await page.reload({waitUntil:'networkidle'});
    await page.waitForSelector('#detail-dialog[open]');
    assert.equal(await page.locator('.detail-title').textContent(),title);
    const file = JSON.parse(await fs.readFile(path.join(directory,'events.json'),'utf8'));
    assert.ok(file.events.some(event => event.title === title && event.category === 'technology' && event.capacity === 12));
    await page.keyboard.press('Escape');
    assert.equal(await page.locator('dialog[open]').count(),0);
    checks.push('Create event: metadata persists in real storage, deep links survive reload, user HTML is escaped, Escape closes dialog');

    await page.locator('[data-info="help"]').click();
    assert.ok(await page.locator('#info-dialog').isVisible());
    await page.keyboard.press('Escape');
    await page.setViewportSize({width:768,height:1024});
    assert.ok(await page.evaluate(() => globalThis.document.documentElement.scrollWidth <= globalThis.innerWidth));
    await page.setViewportSize({width:390,height:844});
    await page.locator('#menu-toggle').click();
    await page.locator('.main-nav [data-route="saved"]').click();
    await page.waitForFunction(() => globalThis.document.querySelector('#section-title').textContent.includes('хадгалсан'));
    assert.ok(await page.locator('#section-title').textContent().then(text => text.includes('хадгалсан')));
    await page.locator('#menu-toggle').click();
    await page.locator('.main-nav [data-route="explore"]').click();
    await page.locator('#search').fill('');
    await page.evaluate(() => globalThis.scrollTo(0,0));
    assert.ok(await page.evaluate(() => globalThis.document.documentElement.scrollWidth <= globalThis.innerWidth));
    await page.locator('.site-header .create-trigger').click();
    assert.ok(await page.locator('#create-dialog').isVisible());
    assert.ok(await page.locator('#create-dialog').evaluate(node => node.scrollWidth <= node.clientWidth));
    await page.keyboard.press('Escape');
    checks.push('Tablet/mobile: no horizontal overflow, mobile menu and form work; help dialog works');

    await page.route('**/events', route => route.abort());
    await page.reload({waitUntil:'networkidle'});
    await page.waitForSelector('[data-retry]');
    await page.unroute('**/events');
    await page.locator('[data-retry]').click();
    await page.waitForSelector('.event-card');
    checks.push('Network failure: meaningful error and working retry');
    assert.deepEqual(errors,[]);
    checks.push('No browser JavaScript errors');
    const report = {checked_at:new Date().toISOString(),browser:browser.version(),scope:'Isolated Chromium UI and file-backed API; sample data',checks,screenshots:['interface-desktop.png','interface-mobile.png']};
    await fs.writeFile(path.join(screenshots,'interface-verification.json'),JSON.stringify(report,null,2)+'\n');
    console.log(checks.map(check => 'PASS: ' + check).join('\n'));
  } finally {
    if (browser) {await browser.close();}
    if (child && child.exitCode === null && child.signalCode === null) {const stopped = once(child,'exit'); child.kill(); await stopped;}
    await fs.rm(directory,{recursive:true,force:true});
  }
})().catch(error => {console.error(error);process.exitCode=1;});
