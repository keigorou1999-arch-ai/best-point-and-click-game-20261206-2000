// A tiny Chrome DevTools Protocol client for the screenshot and play-test scripts: starts the
// static server and a headless Chrome, opens a page, and sends commands over Node's built-in WebSocket.
import { spawn } from 'node:child_process';
import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const CHROME = process.env.CHROME ?? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

export async function startServer(port) {
  const server = spawn(process.execPath, ['serve.ts', '--port', String(port)], { stdio: 'pipe' });
  await new Promise((resolve) => server.stdout.once('data', resolve));
  return server;
}

export async function openChrome(width, height) {
  const profile = mkdtempSync(join(tmpdir(), 'gull-chrome-'));
  const port = 9300 + Math.floor(Math.random() * 500);
  const chrome = spawn(CHROME, ['--headless=new', `--remote-debugging-port=${port}`, `--user-data-dir=${profile}`, `--window-size=${width},${height}`, '--hide-scrollbars', '--force-device-scale-factor=1', 'about:blank'], { stdio: 'ignore' });
  let targets = null;
  for (let i = 0; i < 50 && !targets; i += 1) {
    await sleep(150);
    try {
      targets = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json();
    } catch {
      targets = null;
    }
  }
  const page = targets.find((t) => t.type === 'page');
  const ws = new WebSocket(page.webSocketDebuggerUrl);
  await new Promise((r) => ws.addEventListener('open', r, { once: true }));
  let id = 0;
  const waiting = new Map();
  const errors = [];
  ws.addEventListener('message', (e) => {
    const msg = JSON.parse(e.data);
    if (msg.id && waiting.has(msg.id)) {
      waiting.get(msg.id)(msg);
      waiting.delete(msg.id);
    } else if (msg.method === 'Runtime.exceptionThrown') errors.push(msg.params.exceptionDetails.exception?.description ?? msg.params.exceptionDetails.text);
    else if (msg.method === 'Runtime.consoleAPICalled' && msg.params.type === 'error') errors.push(msg.params.args.map((a) => a.value ?? a.description).join(' '));
    else if (msg.method === 'Network.requestWillBeSent') page.requests.push(msg.params.request.url);
  });
  page.requests = [];
  const send = (method, params = {}) => new Promise((resolve) => {
    id += 1;
    waiting.set(id, resolve);
    ws.send(JSON.stringify({ id, method, params }));
  });
  await send('Runtime.enable');
  await send('Page.enable');
  await send('Network.enable');
  await send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: false });
  const evaluate = async (expression) => {
    const r = await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
    if (r.result?.exceptionDetails) throw new Error(r.result.exceptionDetails.exception?.description ?? 'evaluate failed');
    return r.result?.result?.value;
  };
  const goto = async (url) => {
    await send('Page.navigate', { url });
    await sleep(900);
  };
  const mouse = async (type, x, y, button = 'left') => send('Input.dispatchMouseEvent', { type, x, y, button, buttons: type === 'mousePressed' ? (button === 'left' ? 1 : 2) : 0, clickCount: 1 });
  const click = async (x, y, button = 'left') => {
    await mouse('mouseMoved', x, y, 'none');
    await mouse('mousePressed', x, y, button);
    await mouse('mouseReleased', x, y, button);
  };
  const key = async (code, keyName) => {
    await send('Input.dispatchKeyEvent', { type: 'keyDown', code, key: keyName ?? code });
    await send('Input.dispatchKeyEvent', { type: 'keyUp', code, key: keyName ?? code });
  };
  const screenshot = async (format, quality) => {
    const r = await send('Page.captureScreenshot', { format, quality });
    return Buffer.from(r.result.data, 'base64');
  };
  const close = () => {
    ws.close();
    chrome.kill();
  };
  return { send, evaluate, goto, click, mouse, key, screenshot, close, errors, requests: page.requests, sleep };
}

export { sleep };
