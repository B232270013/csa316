// Capture real browser pages; keep the source URL and timestamp beside the PNG.
const {chromium} = require('playwright');
const fs = require('node:fs/promises');
const path = require('node:path');
const {fileURLToPath} = require('node:url');

async function capture(url, output) {
  const parsed = new URL(url);
  const root = process.cwd() + path.sep;
  if (parsed.protocol === 'file:') {
    if (!path.resolve(fileURLToPath(parsed)).startsWith(root)) {throw new Error('File must be in this workspace');}
  } else if (!['github.com', 'localhost', '127.0.0.1'].includes(parsed.hostname)) {
    throw new Error('Unexpected screenshot host');
  }
  const destination = path.resolve(output);
  if (!destination.startsWith(root)) {throw new Error('Output must be in this workspace');}
  await fs.mkdir(path.dirname(destination), {recursive:true});
  const browser = await chromium.launch({headless:true,
    ...(process.env.SCREENSHOT_BROWSER ? {executablePath:process.env.SCREENSHOT_BROWSER} : {})});
  try {
    const page = await browser.newPage({viewport:{width:1440,height:1000},deviceScaleFactor:1});
    const response = await page.goto(url, {waitUntil:'domcontentloaded',timeout:60000});
    if (parsed.protocol !== 'file:' && (!response || response.status() >= 400)) {
      throw new Error('HTTP '+response?.status());
    }
    await page.evaluate(() => globalThis.document.fonts.ready);
    await page.waitForTimeout(2000);
    await page.screenshot({path:destination,fullPage:true});
    const metadata = {url:page.url(),title:await page.title(),captured_at:new Date().toISOString(),
      browser:browser.version(),http_status:response?.status() ?? null};
    await fs.writeFile(destination+'.json', JSON.stringify(metadata,null,2)+'\n');
    console.log(JSON.stringify(metadata));
  } finally {
    await browser.close();
  }
}

if (require.main === module) {
  capture(...process.argv.slice(2)).catch(error => {console.error(error);process.exitCode=1;});
}
module.exports = {capture};
