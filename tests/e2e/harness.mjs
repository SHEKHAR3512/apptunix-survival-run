// Minimal headless-Chrome driver over the DevTools protocol (no npm deps).
// Sends REAL keyboard events, so tests exercise the actual input path.
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const PORT = 9333;
export const OUT = path.join(path.dirname(fileURLToPath(import.meta.url)), 'out');
const CHROME = process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
export const sleep = (ms) => new Promise(r => setTimeout(r, ms));
export async function launch() {
  const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'atx-e2e-'));
  const chrome = spawn(CHROME, ['--headless=new', `--remote-debugging-port=${PORT}`, `--user-data-dir=${profile}`, '--window-size=1280,720',
    '--autoplay-policy=no-user-gesture-required', '--no-first-run', '--use-gl=angle', '--use-angle=swiftshader', 'about:blank'], { stdio: 'ignore' });
  let targets = [];
  for (let i = 0; i < 50; i++) { try { targets = await (await fetch(`http://127.0.0.1:${PORT}/json`)).json(); if (targets.find(t => t.type === 'page')) break; } catch {} await sleep(200); }
  const ws = new WebSocket(targets.find(t => t.type === 'page').webSocketDebuggerUrl);
  await new Promise(r => (ws.onopen = r));
  let id = 0; const pending = new Map(); const logs = [];
  ws.onmessage = (m) => {
    const d = JSON.parse(m.data);
    if (d.id && pending.has(d.id)) { pending.get(d.id)(d); pending.delete(d.id); }
    if (d.method === 'Runtime.exceptionThrown') logs.push('EXCEPTION: ' + (d.params.exceptionDetails.exception?.description || d.params.exceptionDetails.text));
    if (d.method === 'Runtime.consoleAPICalled' && ['error', 'warning'].includes(d.params.type)) logs.push(d.params.type.toUpperCase() + ': ' + d.params.args.map(a => a.value ?? a.description).join(' '));
  };
  const send = (method, params = {}) => new Promise(r => { const i = ++id; pending.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
  await send('Runtime.enable'); await send('Page.enable');
  await send('Emulation.setDeviceMetricsOverride', { width: 1280, height: 720, deviceScaleFactor: 1, mobile: false });
  const KEYS = { ArrowLeft: 37, ArrowUp: 38, ArrowRight: 39, ArrowDown: 40, ' ': 32, Enter: 13, Shift: 16, Escape: 27 };
  const ev = (type, k) => send('Input.dispatchKeyEvent', { type, key: k, code: k === ' ' ? 'Space' : k === 'Shift' ? 'ShiftLeft' : k, windowsVirtualKeyCode: KEYS[k] });
  const api = {
    logs,
    goto: async (url) => { await send('Page.navigate', { url }); await sleep(1500); },
    eval: async (expr) => { const r = await send('Runtime.evaluate', { expression: expr, returnByValue: true, awaitPromise: true }); if (r.result?.exceptionDetails) throw new Error(r.result.exceptionDetails.exception?.description); return r.result?.result?.value; },
    down: (k) => ev('keyDown', k), up: (k) => ev('keyUp', k),
    press: async (k, ms = 60) => { await ev('keyDown', k); await sleep(ms); await ev('keyUp', k); await sleep(40); },
    shot: async (name) => { fs.mkdirSync(OUT, { recursive: true }); const r = await send('Page.captureScreenshot', { format: 'png' }); const f = `${OUT}/${name}.png`; fs.writeFileSync(f, Buffer.from(r.result.data, 'base64')); return f; },
    close: () => { try { ws.close(); } catch {} chrome.kill(); },
  };
  return api;
}
