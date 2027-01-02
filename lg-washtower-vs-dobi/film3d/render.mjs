// node render.mjs stills 1.5,6.8 out_dir
// node render.mjs video out.mp4 [fps] [from] [to]     (no audio; build.sh adds it)
// Adapted from the animation-skills zach-d-films engine (MIT, (c) 2026 Artem Novitckii).
import { chromium } from 'playwright';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';

const HERE = path.dirname(new URL(import.meta.url).pathname);
const ROOT = path.resolve(HERE, '../..'); // repo root: photos and fonts sit outside film3d/
const types = { '.html': 'text/html', '.js': 'text/javascript', '.jpg': 'image/jpeg', '.otf': 'font/otf' };
const server = http.createServer((req, res) => {
  const p = path.join(ROOT, decodeURIComponent(req.url.split('?')[0]));
  if (!p.startsWith(ROOT + path.sep)) { res.writeHead(403); res.end(); return; }
  fs.readFile(p, (e, d) => { if (e) { res.writeHead(404); res.end(); return; } res.writeHead(200, { 'content-type': types[path.extname(p)] || 'application/octet-stream' }); res.end(d); });
}).listen(0, '127.0.0.1');
await new Promise(r => server.once('listening', r));

const GL = process.env.GL === 'gpu' ? ['--enable-gpu', '--ignore-gpu-blocklist'] : ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'];
const browser = await chromium.launch({ args: GL });
const page = await browser.newPage({ viewport: { width: 1080, height: 1920 } });
let failed = false;
page.on('console', m => { if (m.type() === 'error') console.log('[page]', m.text()); });
page.on('pageerror', e => { failed = true; console.log('[pageerror]', e.message); });
await page.goto(`http://127.0.0.1:${server.address().port}/${path.relative(ROOT, HERE)}/index.html`);
await page.waitForFunction(() => window.ready);
await page.evaluate(() => window.ready);
const frame = async (t, type) => {
  await page.evaluate(t => window.renderAt(t), t);
  if (failed) process.exit(1);
  return page.screenshot(type === 'jpeg' ? { type, quality: 94 } : { type });
};

const [mode, a, b, c, d] = process.argv.slice(2);
if (mode === 'stills') {
  fs.mkdirSync(b, { recursive: true });
  for (const t of a.split(',').map(Number)) {
    const t0 = Date.now();
    fs.writeFileSync(path.join(b, `t_${t.toFixed(2)}.jpg`), await frame(t, 'jpeg'));
    console.log('still', t, Date.now() - t0, 'ms');
  }
} else {
  const fps = Number(b || 30), dur = await page.evaluate(() => window.DURATION);
  const n0 = Math.round(Number(c || 0) * fps), n1 = Math.round(Math.min(Number(d || dur), dur) * fps);
  const ff = spawn('ffmpeg', ['-y', '-v', 'error', '-f', 'image2pipe', '-framerate', String(fps), '-c:v', 'mjpeg', '-i', '-', '-c:v', 'libx264', '-preset', 'medium', '-crf', '18', '-pix_fmt', 'yuv420p', a], { stdio: ['pipe', 'inherit', 'inherit'] });
  const T0 = Date.now();
  for (let n = n0; n < n1; n++) {
    if (!ff.stdin.write(await frame(n / fps, 'jpeg'))) await new Promise(r => ff.stdin.once('drain', r));
    if ((n - n0) % 60 === 0) console.log(`frame ${n}/${n1} ${((Date.now() - T0) / (n - n0 + 1)).toFixed(0)} ms/frame`);
  }
  ff.stdin.end();
  const code = await new Promise(r => ff.on('close', r));
  if (code) process.exit(code);
}
await browser.close();
server.close();
