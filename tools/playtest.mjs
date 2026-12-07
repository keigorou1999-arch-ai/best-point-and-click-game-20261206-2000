// Plays the game from the title screen to the closing card with real mouse clicks and key presses
// in headless Chrome, the way a player would, and fails loudly if any step does not land.
// The viewport is the logical 960x540, so a logical point is a screen pixel. Run: node tools/playtest.mjs
import { writeFileSync, mkdirSync } from 'node:fs';
import { openChrome, startServer } from './chrome.mjs';

const PORT = 8128;
const OUT = process.argv[2] ?? '/tmp/gull-playtest';
mkdirSync(OUT, { recursive: true });
const server = await startServer(PORT);
const chrome = await openChrome(960, 540);
const g = (expr) => chrome.evaluate(`(() => { const g = window.gullStair; return ${expr}; })()`);
const log = [];
let shotN = 0;

async function snap(name) {
  shotN += 1;
  writeFileSync(`${OUT}/${String(shotN).padStart(2, '0')}-${name}.png`, await chrome.screenshot('png'));
}

/** Wait until Ines has stopped and no script is playing; skip spoken lines with clicks, as an impatient player does. */
async function settle(skipLines = true) {
  for (let i = 0; i < 400; i += 1) {
    const st = await g('({ busy: g.busy, walking: g.walker.x !== g.walker.target, fade: !!g.fade, line: g.line && g.line.text, reading: !!g.reading })');
    if (st.line) log.push(`  "${st.line}"`);
    if (!st.busy && !st.walking && !st.fade) return;
    if (st.line && skipLines && !st.walking) await chrome.key('Space', ' ');
    await chrome.sleep(st.walking ? 120 : 60);
  }
  throw new Error('game never settled');
}

async function hotspotCentre(id) {
  const r = await g(`(g.hotspots().find((h) => h.id === '${id}') || {}).rect`);
  if (!r) throw new Error(`hotspot ${id} is not there in ${await g('g.state.scene')}`);
  return [r[0] + r[2] / 2, r[1] + r[3] / 2];
}

async function click(id, button = 'left') {
  const [x, y] = await hotspotCentre(id);
  log.push(`${button === 'left' ? 'click' : 'right-click'} ${id}`);
  await chrome.click(x, y, button);
  await chrome.sleep(60);
  await settle();
}

async function hold(item) {
  const i = await g(`g.state.inventory.indexOf('${item}')`);
  if (i < 0) throw new Error(`no ${item} in inventory`);
  log.push(`pick up ${item}`);
  await chrome.click(22 + i * 86 + 38, 452 + 38);
  await chrome.sleep(60);
}

async function topic(label) {
  await settle();
  const options = await g('g.talkOptions().map((o) => o.label)');
  const i = options.findIndex((o) => o.startsWith(label));
  if (i < 0) throw new Error(`no topic "${label}" in ${JSON.stringify(options)}`);
  log.push(`say "${options[i]}"`);
  await chrome.click(120, 398 + 30 + i * 22 - 5);
  await chrome.sleep(60);
  await settle();
}

async function expect(cond, what) {
  if (!(await g(cond))) throw new Error(`expected ${what} (${cond})`);
  log.push(`  ok: ${what}`);
}

try {
  await chrome.goto(`http://localhost:${PORT}/`);
  await chrome.evaluate('localStorage.clear()');
  await chrome.goto(`http://localhost:${PORT}/`);
  await snap('title');
  await chrome.click(480, 300);
  await chrome.sleep(100);
  await settle();
  await expect("g.mode === 'play' && g.state.scene === 'quay'", 'game started on the quay');

  await click('maren');
  await topic("Who's out");
  await topic("I'll get on");
  await click('quayLamp');
  await expect('g.state.flags.quayLampLooked', 'the quay lamp needs a wick');
  await click('maren');
  await topic('Where would Tobiah');
  await topic("I'll get on");
  await click('teeth', 'right');
  await click('tideBell');
  await expect('g.state.flags.rangBell', 'the bell was rung');
  await click('toStair');
  await expect("g.state.scene === 'stair'", 'up on Gull Stair');

  await click('pell');
  await expect('g.state.flags.heardStep', 'the step sang on the way up');
  await topic('Maren is worried');
  await expect("g.state.inventory.includes('loaf')", "Pell gave his loaf");
  await topic("I'd better");
  await click('singingStep');
  await expect("g.state.inventory.includes('wicks')", 'wicks found under the singing step');
  await click('stairLamp');
  await expect('g.state.flags.stairLampLooked', 'the stair lamp is dry');
  await snap('stair');
  // Bite the loaf: hold it and click Ines herself.
  await hold('loaf');
  const ines = await g('[g.ines.x, g.ines.y - 50]');
  await chrome.click(ines[0], ines[1]);
  await settle();
  await expect('g.state.flags.loafBitten', 'a corner bitten off the loaf');
  await click('toQuay');

  await hold('wicks');
  await click('quayLamp');
  await hold('matches');
  await click('quayLamp');
  await expect('g.state.lit.quayLamp', 'the quay lamp is lit');
  await snap('quay-lit');
  await hold('loaf');
  await click('maren');
  await expect("g.state.inventory.includes('oil')", 'Maren gave her oil for the loaf');
  await click('maren');
  await topic('May I borrow');
  await expect("g.state.inventory.includes('lantern')", 'Maren lent her lantern');
  await topic('How does a boat');
  await topic("I'll get on");
  await hold('matches');
  const lanternSlot = await g("g.state.inventory.indexOf('lantern')");
  await chrome.click(22 + lanternSlot * 86 + 38, 490);
  await settle();
  await expect("g.state.inventory.includes('lanternLit')", 'the lantern is lit below the wind');

  await click('toStair');
  await hold('oil');
  await click('stairLamp');
  await hold('matches');
  await click('stairLamp');
  await expect('g.state.lit.stairLamp', 'the stair lamp is lit');
  await click('pell');
  await topic('Maren gave me');
  await snap('pell-choice');
  await topic('She said to tell');
  await expect('g.state.flags.toldPellTruth', 'Pell heard the oil was from Maren');
  await settle();
  if (await g('!!g.talk')) await topic("I'd better");
  await click('toBeacon');
  await expect("g.state.scene === 'beacon'", 'on the hilltop');

  await click('logbook');
  await snap('logbook');
  for (let i = 0; i < 4; i += 1) {
    await chrome.key('Space', ' ');
    await chrome.sleep(60);
  }
  await expect('!g.reading && g.state.flags.readLogbook', "Tobiah's logbook read to the end");
  await click('beacon');
  await expect('g.walker.x < 500', 'the latched gate keeps Ines out of the yard');
  await hold('pole');
  await click('gate');
  await expect('g.state.flags.gateOpen', 'the gate is open');
  await hold('matches');
  await click('beacon');
  await expect('!g.state.lit.beacon', 'a match will not live in the wind');
  await hold('lanternLit');
  const [bx, by] = await hotspotCentre('beacon');
  log.push('click beacon with the lit lantern');
  await chrome.click(bx, by);
  for (let i = 0; i < 300 && !(await g('g.ending && g.ending.card')); i += 1) {
    const line = await g('g.line && g.line.text');
    if (line) log.push(`  "${line}"`);
    if (i === 40) await snap('homecoming');
    await chrome.sleep(100);
    if (line && i > 45) await chrome.key('Space', ' ');
  }
  await expect('g.ending && g.ending.card && g.state.done', 'the Petrel came home and the closing card shows');
  await chrome.sleep(1400);
  await snap('ending-card');
  const errors = chrome.errors;
  console.log(log.join('\n'));
  console.log(errors.length ? `PAGE ERRORS:\n${errors.join('\n')}` : 'no page errors');
  console.log('PLAYTEST PASSED: title to closing card');
} catch (err) {
  console.log(log.join('\n'));
  console.log(chrome.errors.join('\n'));
  await snap('failure');
  console.log(`PLAYTEST FAILED: ${err.message}`);
  process.exitCode = 1;
} finally {
  chrome.close();
  server.kill();
}
