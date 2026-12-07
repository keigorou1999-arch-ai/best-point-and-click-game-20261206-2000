// Takes the game's screenshots: serves game/, opens each ?shot= scene listed in shots.json in
// headless Chrome at 1280x720 and saves it as a JPEG in screenshots/. Run: node tools/shoot.mjs
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { openChrome, startServer } from './chrome.mjs';

const PORT = 8127;
const shots = JSON.parse(readFileSync('shots.json', 'utf8'));
const server = await startServer(PORT);
const chrome = await openChrome(1280, 720);
mkdirSync('screenshots', { recursive: true });
try {
  for (const shot of shots) {
    await chrome.goto(`http://localhost:${PORT}/${shot.query}`);
    await chrome.sleep(400);
    const jpeg = await chrome.screenshot('jpeg', shot.quality ?? 86);
    writeFileSync(`screenshots/${shot.name}`, jpeg);
    console.log(`${shot.name}: ${(jpeg.length / 1024).toFixed(0)} KiB`);
  }
  const outside = chrome.requests.filter((u) => !u.startsWith(`http://localhost:${PORT}/`) && !u.startsWith('data:'));
  console.log(chrome.errors.length ? `page errors:\n${chrome.errors.join('\n')}` : 'no page errors');
  console.log(outside.length ? `requests outside game/: ${outside.join(', ')}` : 'no requests outside game/');
} finally {
  chrome.close();
  server.kill();
}
