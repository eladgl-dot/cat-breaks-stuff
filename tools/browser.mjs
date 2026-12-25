// A hidden Edge or Chrome with the game in it, for the checks in this folder.
import { spawn } from 'node:child_process';
import { createServer } from 'node:http';
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { extname, join, normalize, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
const SITE = fileURLToPath(new URL('../site/', import.meta.url)), shots = process.argv[2]; // optional folder for screenshots
const exe = ['C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', 'C:/Program Files/Google/Chrome/Application/chrome.exe'].find(existsSync);
if (!exe) throw Error('Edge or Chrome not found');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.png': 'image/png', '.jpg': 'image/jpeg', '.mp3': 'audio/mpeg', '.ttf': 'font/ttf', '.webmanifest': 'application/manifest+json' };
const server = createServer((q, r) => { const p = normalize(join(SITE, decodeURIComponent(new URL(q.url, 'http://x').pathname))), f = p.endsWith(sep) ? p + 'index.html' : p; if (!f.startsWith(normalize(SITE)) || !existsSync(f)) { r.writeHead(404).end(); return; } r.writeHead(200, { 'content-type': TYPES[extname(f)] ?? 'application/octet-stream' }).end(readFileSync(f)); });
await new Promise(ok => server.listen(0, '127.0.0.1', ok));
export const wait = ms => new Promise(ok => setTimeout(ok, ms));
const PACE = `(() => { const raf = requestAnimationFrame.bind(window); let next = 0; window.__pace = 0;
  window.requestAnimationFrame = f => { const go = ms => { if (!window.__pace) return f(ms); if (ms < next - 1) return raf(go); next = Math.max(next + 1000 / window.__pace, ms); f(ms); }; return raf(go); }; })()`;

/** opens the game in its own hidden browser, runs body, returns the errors the game made */
export async function open({ touch, soft }, body) {
  const dir = mkdtempSync(join(tmpdir(), 'cat-quality-'));
  const app = spawn(exe, ['--headless=new', '--remote-debugging-port=0', `--user-data-dir=${dir}`, '--no-first-run', '--mute-audio', '--window-size=1340,800', ...(soft ? ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] : []), 'about:blank'], { stdio: ['ignore', 'ignore', 'pipe'] });
  try {
    const port = await new Promise((ok, no) => { let s = ''; app.stderr.on('data', d => { s += d; const m = s.match(/ws:\/\/[^:]+:(\d+)/); if (m) ok(m[1]); }); app.on('exit', () => no(Error('browser closed early'))); setTimeout(() => no(Error('browser did not start')), 20000).unref(); });
    const page = (await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find(p => p.type === 'page');
    const ws = new WebSocket(page.webSocketDebuggerUrl); await new Promise((ok, no) => { ws.onopen = ok; ws.onerror = no; });
    let id = 0; const open = new Map(), errors = [];
    ws.onmessage = m => { const d = JSON.parse(m.data); if (d.id) { const p = open.get(d.id); open.delete(d.id); d.error ? p.no(Error(d.error.message)) : p.ok(d.result); } else if (d.method === 'Runtime.exceptionThrown') { const x = d.params.exceptionDetails, text = x.exception?.description ?? x.text; if (JSON.stringify(x).includes(`127.0.0.1:${server.address().port}`)) errors.push(text); else console.log('note: error from outside the game (browser or extension): ' + text.split('\n')[0]); } };
    const send = (method, params = {}) => new Promise((ok, no) => { open.set(++id, { ok, no }); ws.send(JSON.stringify({ id, method, params })); });
    const run = async e => { const r = await send('Runtime.evaluate', { expression: e, awaitPromise: true, returnByValue: true }); if (r.exceptionDetails) throw Error(r.exceptionDetails.exception?.description ?? r.exceptionDetails.text); return r.result.value; };
    await send('Runtime.enable'); await send('Page.enable');
    await send('Emulation.setDeviceMetricsOverride', { width: 1340, height: 800, deviceScaleFactor: 1, mobile: !!touch });
    if (touch) await send('Emulation.setTouchEmulationEnabled', { enabled: true });
    await send('Page.addScriptToEvaluateOnNewDocument', { source: PACE });
    await send('Page.navigate', { url: `http://127.0.0.1:${server.address().port}/?debug` });
    for (let i = 0; !await run('!!window.__g'); i++) { if (i > 300) throw Error('game did not load'); await wait(200); }
    /** watch for some seconds; returns one line per second */
    const watch = async secs => { const out = []; for (let i = 0; i < secs; i++) { await wait(1000); out.push(await run(`({ fps: parseInt(document.getElementById('fps').textContent), tier: __g.tier, dpr: __g.room ? document.getElementById('c').width / innerWidth : 0 })`)); } return out; };
    const shot = async name => { if (shots) writeFileSync(join(shots, name + '.png'), Buffer.from((await send('Page.captureScreenshot')).data, 'base64')); };
    const size = (width, height) => send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: !!touch }), go = async room => { if (await run('__g.here') === room) return; await run(`__g.travel('${room}')`); for (let i = 0; i < 80 && await run('__g.going || __g.here !== "' + room + '"'); i++) await wait(100); await wait(400); }, look = async (wall, pitch = -.21) => { await run(`Object.assign(__g.view, { yaw: -${wall} * Math.PI / 4, pitch: ${pitch}, z: 1 }); __g.place()`); await wait(250); };
    const tap = async (x, y) => { for (const type of ['mousePressed', 'mouseReleased']) await send('Input.dispatchMouseEvent', { type, x, y, button: 'left', clickCount: 1 }); };
    const save = async (name, data) => { if (shots && data) writeFileSync(join(shots, name), Buffer.from(data, 'base64')); };
    await body({ send, save, size, go, look, tap, run, watch, shot, cpu: rate => send('Emulation.setCPUThrottlingRate', { rate }), pace: f => run(`window.__pace = ${f}`) });
    ws.close(); return errors;
  } finally { if (app.exitCode === null) { const gone = new Promise(ok => app.on('exit', ok)); app.kill(); await gone; } for (let i = 0; i < 10; i++) { try { rmSync(dir, { recursive: true, force: true }); break; } catch { await wait(300); } } }
}
export const close = () => { server.closeAllConnections(); server.close(); };

let failed = 0;
export async function check(name, opts, body) {
  const bad = [], need = (ok, what) => { if (!ok) bad.push(what); }; let line = '';
  const show = rows => { line += '\n      ' + (typeof rows === 'string' ? rows : rows.map(r => `${r.fps}/q${r.tier}`).join(' ')); return rows; };
  try { for (const e of await open(opts, g => body({ ...g, need, show }))) bad.push('page error: ' + e); } catch (e) { bad.push(String(e)); }
  console.log(`${bad.length ? 'FAIL' : 'ok  '}  ${name}${line}${bad.map(b => '\n      -> ' + b).join('')}`); if (bad.length) failed++;
}
export function done() { close(); console.log(failed ? `${failed} failed` : 'all passed'); process.exitCode = failed ? 1 : 0; }
