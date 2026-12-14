// Drives the "Xưởng Video Shorts" studio (a single index.html) in a real Chrome over the DevTools protocol, with
// Node's built-in WebSocket: no Playwright or other package needed. Used by build-cartoon-video.mjs.
import { spawn } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';

export const STUDIO = process.env.STUDIO_HTML || resolve(import.meta.dirname, "../../../index.html");
// STUDIO_URL opens the studio from a web address instead (e.g. a local server, to try ?mau=<name> sample links).
const STUDIO_URL = process.env.STUDIO_URL || '';
const CHROME = process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const sleep = ms => new Promise(r => setTimeout(r, ms));

/** Opens the studio in a fresh Chrome profile; returns { ev(expr), close() }. ev awaits promises and returns JSON values. */
/** port 0 (default): Chrome picks a free port and writes it to DevToolsActivePort, so two builds can run side by side
    without one driving the other's browser. */
export async function openStudio({ port = 0, log = () => {} } = {}) {
  const profile = mkdtempSync(join(tmpdir(), 'studio-cdp-'));
  // A visible window keeps WebGPU/WebCodecs hardware paths on (the studio's own demo script says the same on a Mac).
  const chrome = spawn(CHROME, [`--remote-debugging-port=${port}`, `--user-data-dir=${profile}`, '--no-first-run',
    '--no-default-browser-check', '--autoplay-policy=no-user-gesture-required', '--window-size=1400,900', 'about:blank'],
  { stdio: 'ignore' });
  let target;
  for (let i = 0; i < 60 && !target; i++) {
    await sleep(500);
    if (!port) try { port = Number(readFileSync(join(profile, 'DevToolsActivePort'), 'utf8').split('\n')[0]) || 0; } catch { /* not written yet */ }
    if (!port) continue;
    try { target = (await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find(t => t.type === 'page'); } catch { /* not up yet */ }
  }
  if (!target) { chrome.kill(); throw new Error('Chrome did not open its debugging port'); }
  const ws = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise((res, rej) => { ws.onopen = res; ws.onerror = rej; });
  let id = 0; const waiting = new Map();
  ws.onmessage = m => {
    const d = JSON.parse(m.data);
    if (d.id && waiting.has(d.id)) { waiting.get(d.id)(d); waiting.delete(d.id); }
    else if (d.method === 'Runtime.consoleAPICalled') log(d.params.args.map(a => a.value ?? a.description ?? '').join(' '));
    else if (d.method === 'Runtime.exceptionThrown') log('PAGE ERROR ' + (d.params.exceptionDetails.exception?.description || d.params.exceptionDetails.text));
  };
  const send = (method, params = {}) => new Promise(res => { const n = ++id; waiting.set(n, res); ws.send(JSON.stringify({ id: n, method, params })); });
  await send('Runtime.enable');
  await send('Page.enable');
  // Skip the welcome screen and use the full ("pro") panel, as the studio's own tests do (kiem-thu/chung.py prep()).
  await send('Page.addScriptToEvaluateOnNewDocument', { source: "try{localStorage.setItem('xuong-video-welcomed','1');localStorage.setItem('xuong-video-ui','pro')}catch(e){}" });
  await send('Page.navigate', { url: STUDIO_URL || 'file://' + STUDIO });
  await sleep(2500);
  const ev = async expr => {
    const r = await send('Runtime.evaluate', { expression: expr, awaitPromise: true, returnByValue: true });
    if (r.result?.exceptionDetails) throw new Error(r.result.exceptionDetails.exception?.description || r.result.exceptionDetails.text);
    return r.result?.result?.value;
  };
  await ev("(()=>{const m=document.querySelector('#modal.on');if(m)m.classList.remove('on')})()");
  const close = async () => { try { ws.close(); } catch { /* gone */ } chrome.kill(); await sleep(800); rmSync(profile, { recursive: true, force: true }); };
  return { ev, close };
}
