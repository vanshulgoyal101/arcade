// Five-player Mafia smoke test against the live Supabase backend.
// Serves the committed site locally (or set BASE=https://games.vanshul.com) and
// plays a full game in five browser contexts: lobby, night, day, vote, result.
// Checks for role leaks, runtime errors and layout shifts. SHOTS=<dir> saves
// screenshots; PW_CHANNEL=chrome uses a local Chrome.
//   node scripts/mafia-e2e.mjs            (MODERATED=1 for a host-moderated room)
// VERIFY_ANALYTICS=1 checks actual client events without storing test analytics.
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { resolve, extname, sep } from 'node:path';
import { chromium } from 'playwright';

const root = process.cwd();
const shots = process.env.SHOTS;
const BASE_OVERRIDE = process.env.BASE;
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.json': 'application/json' };
let base = BASE_OVERRIDE;
let server;
if (!base) {
  server = createServer(async (req, res) => {
    try {
      const path = decodeURIComponent(new URL(req.url, 'http://x').pathname);
      let file = resolve(root, '.' + path);
      if (!file.startsWith(root + sep) && file !== root) return res.writeHead(403).end();
      if ((await stat(file)).isDirectory()) file = resolve(file, 'index.html');
      res.writeHead(200, { 'Content-Type': types[extname(file)] || 'application/octet-stream' });
      res.end(await readFile(file));
    } catch { res.writeHead(404).end('nf'); }
  });
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  base = `http://127.0.0.1:${server.address().port}`;
}

const browser = await chromium.launch(process.env.PW_CHANNEL ? { channel: process.env.PW_CHANNEL } : {});
const names = ['Asha', 'Bilal', 'Chen', 'Dev', 'Esme'];
const pages = [];
const errors = [];
const analytics = [];
const verifyAnalytics = process.env.VERIFY_ANALYTICS === '1';
for (let i = 0; i < names.length; i++) {
  const ctx = await browser.newContext({ viewport: i === 0 ? { width: 1280, height: 900 } : { width: 390, height: 844 } });
  if (!verifyAnalytics) await ctx.addInitScript(() => localStorage.setItem('arcade.analytics.disabled', '1'));
  await ctx.route('**/rest/v1/arcade_events', route => route.fulfill({ status: 201, body: '' }));
  await ctx.route('**/rest/v1/rpc/arcade_track', route => {
    analytics.push(...route.request().postDataJSON().p_events);
    return route.fulfill({ json: 1 });
  });
  await ctx.addInitScript(() => {
    window.__shifts = [];
    new PerformanceObserver((l) => { for (const e of l.getEntries()) if (!e.hadRecentInput) window.__shifts.push({ v: +e.value.toFixed(4), phase: document.body?.dataset.phase, src: e.sources.map((s) => (s.node?.className || s.node?.nodeName || '?') + ` ${s.previousRect.y}->${s.currentRect.y} h${s.previousRect.height}->${s.currentRect.height}`).join(' | ') }); }).observe({ type: 'layout-shift', buffered: true });
  });
  const page = await ctx.newPage();
  page.on('pageerror', (e) => errors.push(`${names[i]}: ${e.message}`));
  page.on('console', (m) => { if (m.type() === 'error') errors.push(`${names[i]} console: ${m.text()}`); });
  pages.push(page);
}
const [host, ...guests] = pages;
const shot = async (page, name) => { if (shots) await page.screenshot({ path: `${shots}/${name}.png`, fullPage: true }); };

await host.goto(`${base}/mafia/`);
const moderated = !!process.env.MODERATED;
await host.fill('#name', 'Asha');
if (moderated) await host.check('input[value="moderator"]');
await host.click('button[type="submit"]');
await host.waitForSelector('.code-tiles');
const code = new URL(host.url()).searchParams.get('room');
console.log('room', code);
if (verifyAnalytics) {
  await host.click('[data-action="avatar-menu"]');
  await host.click('.av-opt[data-value="19"]');
  await host.locator('.person.me .av.custom').waitFor();
}
await shot(host, 'lobby-host-1280');

for (let i = 0; i < guests.length; i++) {
  const g = guests[i];
  await g.goto(`${base}/mafia/?room=${code}`);
  await g.fill('#name', names[i + 1]);
  await g.click('button[type="submit"]');
  await g.waitForSelector('.code-tiles');
}
await shot(guests[0], 'lobby-guest-390');
await host.waitForFunction(() => document.querySelectorAll('.people .person').length === 5, null, { timeout: 15000 });
console.log('host sees 5 players');

// Shorten discussion so the test moves.
await host.click('[data-action="day"][data-value="60"]');
await host.waitForSelector('[data-action="day"][data-value="60"][aria-pressed="true"]');
await host.click('[data-action="start"]');
for (const p of pages) await p.waitForFunction(() => document.body.dataset.phase === 'night', null, { timeout: 15000 });
console.log('all at night');
await shot(host, 'night-reveal-1280');

// Dismiss reveal overlays.
for (const p of pages) {
  const btn = p.locator('#reveal button');
  if (await btn.count() && await btn.first().isVisible()) await btn.first().click();
}

const roleOf = (p) => p.evaluate(() => document.querySelector('.role-card')?.className.match(/r-(\w+)/)?.[1] ?? null);
const roles = [];
for (const p of pages) roles.push(await roleOf(p));
console.log('roles', roles);

// Leak check: no non-Mafia player sees anyone else's role tag in the roster.
for (let i = 0; i < pages.length; i++) {
  const tags = await pages[i].locator('.side-col .role-tag').count();
  if (roles[i] === 'moderator') {
    if (tags !== 4) throw new Error(`moderator should see all 4 roles, saw ${tags}`);
    continue;
  }
  if (roles[i] !== 'mafia' && tags > 0) throw new Error(`${names[i]} (${roles[i]}) sees ${tags} role tags at night`);
}
console.log('no role leaks at night');

for (let i = 0; i < pages.length; i++) {
  if (roles[i] === 'villager' || roles[i] === 'moderator') continue;
  await pages[i].locator('.panel [data-action="act"]:not([disabled])').first().click();
}
const mafiaPage = pages[roles.indexOf('mafia')];
const mafiaViewport = mafiaPage.viewportSize();
if (mafiaViewport && mafiaViewport.width !== 390) await mafiaPage.setViewportSize({ width: 390, height: 844 });
await shot(mafiaPage, 'night-mafia-390');
if (mafiaViewport && mafiaViewport.width !== 390) await mafiaPage.setViewportSize(mafiaViewport);
for (const p of pages) await p.waitForFunction(() => document.body.dataset.phase === 'day', null, { timeout: 20000 });
console.log('day reached');
await shot(host, 'day-1280');
await host.click('[data-action="advance"]');
for (const p of pages) await p.waitForFunction(() => document.body.dataset.phase === 'vote', null, { timeout: 15000 });
console.log('vote reached');
for (const p of pages) {
  if (!(await p.locator('[data-action="skip"]').count())) continue;
  await p.locator('.panel [data-action="act"]:not([disabled])').first().click();
  await p.waitForTimeout(150);
}
await shot(guests[1], 'vote-390');
await shot(host, 'vote-1280');
await host.waitForFunction(() => ['night', 'over'].includes(document.body.dataset.phase), null, { timeout: 70000 });
console.log('after vote phase:', await host.evaluate(() => document.body.dataset.phase));
await shot(host, 'after-vote-1280');
if (verifyAnalytics) {
  for (const p of pages) await p.evaluate(() => dispatchEvent(new Event('pagehide')));
  for (let i = 0; i < 50 && analytics.filter(x => x.event === 'game_start').length < 5; i++) await host.waitForTimeout(100);
  assert.equal(analytics.filter(x => x.event === 'room_created').length, 1);
  assert.equal(analytics.filter(x => x.event === 'room_joined').length, 4);
  assert.equal(analytics.filter(x => x.event === 'game_start').length, 5);
  assert.equal(analytics.filter(x => x.event === 'avatar_use').length, 5);
  assert.equal(analytics.filter(x => x.event === 'avatar_select' && x.value === 19).length, 1);
  assert.equal(analytics.filter(x => x.event === 'avatar_use' && x.value === 19).length, 1);
  const encoded = JSON.stringify(analytics);
  assert(!encoded.includes(code) && names.every(name => !encoded.includes(name)), 'private room information must not be logged');
  assert(!analytics.some(x => 'role' in x || 'token' in x || 'target' in x));
  console.log('PASS client analytics: create, join, starts, selections and per-game avatar use; no names or room code');
}

// Layout shift check on a guest.
const cls = await guests[0].evaluate(() => new Promise((r) => {
  let total = 0;
  new PerformanceObserver((l) => { for (const e of l.getEntries()) if (!e.hadRecentInput) total += e.value; }).observe({ type: 'layout-shift', buffered: true });
  setTimeout(() => r(total), 300);
}));
console.log('guest CLS', cls.toFixed(4));
console.log('errors', errors.length ? errors : 'none');
const shifted = [];
for (let i = 0; i < pages.length; i++) {
  const shifts = await pages[i].evaluate(() => window.__shifts);
  if (shifts.length) shifted.push({ name: names[i], shifts });
}
await browser.close();
server?.close();
if (errors.length || shifted.length || cls > 0.01) {
  console.error('FAIL', { errors, shifted, cls });
  process.exit(1);
}
console.log('PASS mafia five-player game');
