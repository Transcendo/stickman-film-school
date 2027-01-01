// 用无头 Chrome 逐帧出图或出片，不装任何 npm 包。需要 Node >= 22、Google Chrome，出片另需 ffmpeg。
// Frame-exact stills, contact sheets and video through headless Chrome. No npm packages.
//   node tools/render.mjs sheet --demo cover --on 1 --n 12 --out a.png        一个手法的接触表 (lang=en for English)
//   node tools/render.mjs sheets --on 0,1 --out dir                          全部手法，一个手法一行
//   node tools/render.mjs sheet --take 8 --n 40 --cols 8 --out b.png         《拍八遍》第 8 遍
//   node tools/render.mjs video --take all --fps 30 --jobs 4 --out c.mp4     《拍八遍》整片（带声音）
//   node tools/render.mjs readme                                             重画 README 和分享图
//   node tools/render.mjs check                                              每个演示都跑一遍，报错或空画面就失败
import { spawn } from 'node:child_process';
import fs from 'node:fs'; import http from 'node:http'; import os from 'node:os'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../docs'), mode = process.argv[2], o = {};
for (let i = 3; i < process.argv.length; i += 2) o[process.argv[i].slice(2)] = process.argv[i + 1];
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png' };
const server = http.createServer((q, r) => { const f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0])); if (!f.startsWith(ROOT + path.sep) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream', 'cache-control': 'no-store' }); fs.createReadStream(f).pipe(r); });
await new Promise((r) => server.listen(0, '127.0.0.1', r));
const open = [], quit = (code, msg) => { if (msg) console.error(msg); for (const c of open) try { c.proc.kill('SIGKILL'); } catch {} setTimeout(() => { for (const c of open) try { fs.rmSync(c.prof, { recursive: true, force: true }); } catch {} process.exit(code); }, 200); };
const mac = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', BIN = process.env.CHROME || (fs.existsSync(mac) ? mac : 'google-chrome');
async function chrome(W = 1920) {
  const prof = fs.mkdtempSync(path.join(os.tmpdir(), 'film-')), url = `http://127.0.0.1:${server.address().port}/capture.html?w=${W}&lang=${o.lang || 'zh'}`;
  const proc = spawn(BIN, ['--headless=new', `--user-data-dir=${prof}`, '--remote-debugging-port=0', '--no-first-run', '--no-default-browser-check', '--mute-audio', '--window-size=1920,1080', ...(process.env.CI ? ['--no-sandbox'] : []), url], { stdio: 'ignore' });
  open.push({ proc, prof }); let port, page;
  for (let i = 0; i < 300 && !page; i++) { await new Promise((r) => setTimeout(r, 100)); try { port ??= fs.readFileSync(path.join(prof, 'DevToolsActivePort'), 'utf8').split('\n')[0]; page = (await (await fetch(`http://127.0.0.1:${port}/json/list`)).json()).find((x) => x.type === 'page' && x.url.startsWith('http')); } catch {} }
  if (!page) return quit(1, 'Chrome did not start');
  const ws = new WebSocket(page.webSocketDebuggerUrl); await new Promise((r, j) => { ws.onopen = r; ws.onerror = j; });
  let id = 0; const wait = new Map(); ws.onmessage = (m) => { const d = JSON.parse(m.data); wait.get(d.id)?.(d); wait.delete(d.id); };
  const ev = (expression) => new Promise((r, j) => { const n = ++id, to = setTimeout(() => quit(1, 'no answer from Chrome for 60 s'), 60000); wait.set(n, (d) => { clearTimeout(to); const x = d.result?.exceptionDetails || d.error; x ? j(new Error(JSON.stringify(x).slice(0, 600))) : r(d.result.result.value); }); ws.send(JSON.stringify({ id: n, method: 'Runtime.evaluate', params: { expression, awaitPromise: true, returnByValue: true } })); });
  for (let i = 0; i < 100; i++) { if (await ev('window.READY === true')) break; await new Promise((r) => setTimeout(r, 50)); }
  return { ev };
}
const b64 = (s) => Buffer.from(s, 'base64');
const ff = (args) => { const p = spawn('ffmpeg', ['-v', 'error', '-y', ...args], { stdio: ['pipe', 'inherit', 'inherit'] }); return { p, done: new Promise((r) => p.on('close', r)) }; };
const feed = async (p, b) => { if (!p.stdin.write(b)) await new Promise((r) => p.stdin.once('drain', r)); };
try {
  if (mode === 'sheet') {
    const c = await chrome(+(o.w || 480)); fs.writeFileSync(o.out, b64(await c.ev(`CAP.sheet(${JSON.stringify(o)})`)));
  } else if (mode === 'sheets') {
    const c = await chrome(+(o.w || 300)), out = await c.ev(`CAP.sheets(${JSON.stringify(o)})`); fs.mkdirSync(o.out, { recursive: true }); out.forEach((s, i) => fs.writeFileSync(path.join(o.out, `sheet-${i + 1}.png`), b64(s)));
  } else if (mode === 'still') {
    const c = await chrome(+(o.w || 1920)); fs.writeFileSync(o.out, b64(await c.ev(`CAP.still(${JSON.stringify(o)})`)));
  } else if (mode === 'readme') {                                          // README 和分享图，存到 docs/img
    const img = path.join(ROOT, 'img'), c = await chrome(600), fps = 15, n = Math.round(await c.ev('CAP.pairLength()') * fps), gif = path.join(img, 'pairs.gif');
    const { p, done } = ff(['-f', 'image2pipe', '-framerate', String(fps), '-i', '-', '-filter_complex', 'split[a][b];[a]palettegen=max_colors=48:stats_mode=diff[p];[b][p]paletteuse=dither=none:diff_mode=rectangle', gif]);
    for (let i = 0; i < n; i++) await feed(p, b64(await c.ev(`CAP.pair(${i / fps})`))); p.stdin.end(); if (await done) throw new Error('gif failed');
    for (const l of ['zh', 'en']) { await c.ev(`window.LANG='${l}'`); fs.writeFileSync(path.join(img, `eight-${l}.png`), b64(await c.ev('CAP.eight({ s: 6.9 })'))); }
    const big = await chrome(1280); fs.writeFileSync(path.join(img, 'hit.png'), b64(await big.ev('CAP.still({ take: 8, t: Takes.clock(6.9, 8) + 0.3 })'))); fs.writeFileSync(path.join(img, 'social.png'), b64(await big.ev('CAP.social()')));
  } else if (mode === 'check') {
    const c = await chrome(480), bad = await c.ev('CAP.check()'); if (bad.length) quit(1, bad.join('\n')); else console.log(await c.ev('CAP.summary()'));
  } else if (mode === 'video') {
    const fps = +(o.fps || 30), W = +(o.w || 1920), c = await chrome(W), q = JSON.stringify(o), N = Math.round(await c.ev(`CAP.length(${q})`) * fps), jobs = Math.min(+(o.jobs || 4), N), t0 = Date.now();
    const cs = [c, ...await Promise.all(Array.from({ length: jobs - 1 }, () => chrome(W)))], parts = [];
    await Promise.all(cs.map(async (k, j) => {
      const a = Math.floor(N * j / jobs), b = Math.floor(N * (j + 1) / jobs), f = `${o.out}.part${j}.mp4`; parts[j] = f;
      const { p, done } = ff(['-f', 'image2pipe', '-framerate', String(fps), '-i', '-', '-vf', 'scale=out_color_matrix=bt709:out_range=tv,format=yuv420p', '-c:v', 'libx264', '-threads', '2', '-preset', 'medium', '-crf', o.crf || '16', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', f]);
      for (let i = a; i < b; i++) await feed(p, b64(await k.ev(`CAP.frame(${q},${i / fps})`))); p.stdin.end(); if (await done) throw new Error('ffmpeg failed on part ' + j);
    }));
    const list = o.out + '.txt', wav = o.out + '.wav', s = await c.ev(`CAP.sound(${q})`); fs.writeFileSync(list, parts.map((f) => `file '${path.resolve(f)}'`).join('\n')); if (s) fs.writeFileSync(wav, b64(s));
    if (await ff(['-f', 'concat', '-safe', '0', '-i', list, ...(s ? ['-i', wav, '-c:a', 'aac', '-b:a', '192k'] : []), '-c:v', 'copy', '-movflags', '+faststart', o.out]).done) throw new Error('join failed');
    for (const f of [...parts, list, ...(s ? [wav] : [])]) fs.unlinkSync(f); console.log(`${N} frames in ${((Date.now() - t0) / 1000).toFixed(0)} s -> ${o.out}`);
  }
  quit(0);
} catch (e) { quit(1, String(e.stack || e)); }
