// Render captured command output as a labelled report, without inventing UI evidence.
const fs = require('node:fs/promises');
const path = require('node:path');
const {createHash} = require('node:crypto');
const escape = value => value.replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
(async () => {
  const [source, destination, title='Captured command output'] = process.argv.slice(2);
  const root = process.cwd()+path.sep;
  for (const file of [source,destination]) {
    if (!path.resolve(file).startsWith(root)) {throw new Error('Evidence files must be in the workspace');}
  }
  const bytes = await fs.readFile(source);
  if (!bytes.length) {throw new Error('Captured output is empty');}
  const digest = createHash('sha256').update(bytes).digest('hex');
  const content = `<!doctype html><html lang="en"><meta charset="utf-8"><title>${escape(title)}</title>
  <style>body{margin:36px;background:#f5f7fb;color:#183153;font:16px system-ui}h1{font-size:28px}p{line-height:1.6}pre{padding:24px;background:#102136;color:#e5edf5;font:14px/1.5 monospace;white-space:pre-wrap;overflow-wrap:anywhere;border-radius:12px}footer{font:12px monospace;overflow-wrap:anywhere}</style>
  <h1>${escape(title)}</h1><p>Source: ${escape(source)}. Rendered from actual captured output; this is a report view.</p>
  <pre>${escape(bytes.toString('utf8'))}</pre><footer>SHA256 ${digest}</footer></html>`;
  await fs.mkdir(path.dirname(destination),{recursive:true});
  await fs.writeFile(destination,content);
})().catch(error => {console.error(error);process.exitCode=1;});
