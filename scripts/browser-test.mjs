import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { readdirSync, existsSync, mkdirSync } from 'node:fs';
import { resolve, extname, sep } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { chromium } from 'playwright';
import sharp from 'sharp';
import { GAME_ORDER, gameName } from '../assets/games.js';
import { verifyResultCycles } from './result-lifecycle.mjs';
import { verifyLayoutStability } from './layout-stability.mjs';
import { verifyMafiaNavigation } from './mafia-navigation.mjs';

const root = resolve(fileURLToPath(new URL('..', import.meta.url)));
// Party games keep no scores, so the score-game checks (result overlay, rails,
// leaderboards) skip them; they get their own smoke check below.
const PARTY_GAMES = ['mafia'];
const games = readdirSync(root).filter(name => existsSync(resolve(root, name, 'src/main.ts')) && !PARTY_GAMES.includes(name));
const artifacts = process.env.ARCADE_SCREENSHOTS;
if (artifacts) mkdirSync(artifacts, { recursive: true });
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.json': 'application/json', '.webmanifest': 'application/manifest+json' };
const server = createServer(async (request, response) => {
  try {
    const path = decodeURIComponent(new URL(request.url, 'http://localhost').pathname);
    let file = resolve(root, '.' + path);
    if (!file.startsWith(root + sep) && file !== root) { response.writeHead(403).end(); return; }
    if ((await stat(file)).isDirectory()) file = resolve(file, 'index.html');
    response.writeHead(200, { 'Content-Type': types[extname(file)] || 'application/octet-stream' });
    response.end(await readFile(file));
  } catch {
    response.writeHead(404, { 'Content-Type': 'text/html' });
    response.end(await readFile(resolve(root, '404.html')));
  }
});
await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
const base = `http://127.0.0.1:${server.address().port}`;
let browser;
try {
  browser = await chromium.launch(process.env.PW_CHANNEL ? { channel: process.env.PW_CHANNEL } : {});
  await verifyMafiaNavigation(browser, base, artifacts);
  await verifyLayoutStability(browser, base);
  for (const width of [1440, 1024, 390, 320]) {
    for (const signedIn of [false, true]) {
      const context = await browser.newContext({ viewport: { width, height: 900 }, serviceWorkers: 'block' });
      await context.addInitScript(() => localStorage.setItem('arcade.analytics.disabled', '1'));
      const rows = Array.from({ length: 50 }, (_, i) => ({
        rank: i + 1, best: 100 - i, display_name: `Player ${i + 1}`, user_id: `player-${i}`, avatar_url: 'a:fox',
      }));
      await context.route('**/rest/v1/rpc/arcade_leaderboard', route => route.fulfill({
        json: { wordle: { top: rows.slice(0, 10) } },
      }));
      await context.route('**/assets/vendor/supabase.js', route => route.fulfill({
        contentType: 'text/javascript',
        body: `export function createClient() { return {
          auth: {
            onAuthStateChange: callback => {
              setTimeout(() => callback('INITIAL_SESSION', ${signedIn ? "{ user: { id: 'browser-player', user_metadata: {} } }" : 'null'}), 100);
            }
          },
          from: () => ({ select: () => ({ eq: () => ({
            maybeSingle: async () => ({ data: { display_name: 'Browser Player', avatar: 'a:fox' }, error: null })
          }) }) }),
          rpc: async (name, args) => ({ data: name === 'arcade_leaderboard'
            ? Object.fromEntries(args.p_games.map(slug => [slug, { top: ${JSON.stringify(rows)}.slice(0, args.p_limit) }]))
            : [], error: null })
        }; }`,
      }));
      const page = await context.newPage();
      const errors = [];
      page.on('pageerror', error => errors.push(error.message));
      await page.goto(`${base}/wordle/`, { waitUntil: 'networkidle' });
      await page.locator('.rail-board:not([hidden])').waitFor();
      assert.equal(await page.locator('.rail-board-list li:visible').count(), 5);
      assert.equal(await page.locator('.about details').evaluate(el => el.open),
        await page.locator('body').evaluate(el => el.classList.contains('rails-on')));
      assert.equal(await page.locator('.rail-more').evaluate(el => el.open), false);
      assert.equal(await page.locator('.rail-controls').evaluate(el => el.open), false);
      const board = await page.locator('#app').boundingBox();
      const rail = await page.locator('.rail').boundingBox();
      if (await page.locator('body').evaluate(el => el.classList.contains('rails-on'))) {
        assert(rail.x >= board.x + board.width + 16, 'rail must not overlap gameplay');
        assert(rail.width >= 280, 'side rails must have room for readable player names');
      } else {
        assert(rail.y >= board.y + board.height, 'rail must follow gameplay');
      }
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false);
      assert.equal(await page.locator('.rail-who').first().evaluate(el => el.scrollWidth > el.clientWidth), false, 'short player names must fit');
      if (artifacts && !signedIn) await page.screenshot({ path: resolve(artifacts, `compact-rails-${width}.png`), fullPage: true });
      await page.locator('.rail-board-extra > summary').focus();
      await page.keyboard.press('Enter');
      assert.equal(await page.locator('.rail-board-list li:visible').count(), 10);
      await page.locator('.rail-board .rail-all').click();
      await page.waitForURL(`${base}/`);
      if (signedIn) await page.locator('#profileBtn').waitFor();
      await page.locator('#lbOverlay.show .lb-game[open][data-game="wordle"]').waitFor();
      assert.equal(await page.locator('#lbBody li:visible').count(), 50);
      await page.locator('#lbClose').click();
      await page.locator('#lbBtn').click();
      await page.locator('.lb-game').last().waitFor();
      assert.equal(await page.locator('.lb-game').count(), 10, 'hub button still opens every game');
      assert.deepEqual(errors, [], 'rail-to-hub navigation must not cause runtime errors');
      console.log(`PASS compact rails ${width}px ${signedIn ? 'signed in' : 'guest'}: preview, keyboard expansion, full board navigation`);
      await context.close();
    }
  }
  for (const width of [1280, 390, 320]) await verifyResultCycles(browser, base, games, width, artifacts);
  for (const width of [1280, 390, 320]) {
    const context = await browser.newContext({ viewport: { width, height: 900 }, serviceWorkers: 'block', reducedMotion: 'reduce' });
    await context.route('https://**', route => route.abort());
    const classic = width === 390;
    await context.addInitScript(classic => {
      try { localStorage.setItem('arcade.theme', classic ? 'classic' : 'refined'); } catch {}
    }, classic);
    for (const localFile of [false, true]) {
      const page = await context.newPage();
      const errors = [];
      page.on('pageerror', error => errors.push(error.message));
      const url = localFile ? pathToFileURL(resolve(root, '404.html')).href : `${base}/missing/nested/page`;
      const response = await page.goto(url, { waitUntil: 'load' });
      if (!localFile) assert.equal(response.status(), 404);
      await page.locator('img').evaluateAll(images => Promise.all(images.map(image => image.decode())));
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false, `404: overflow at ${width}`);
      assert.equal(await page.locator('body').evaluate(element => getComputedStyle(element).color), classic ? 'rgb(238, 241, 247)' : 'rgb(242, 244, 249)', '404: stylesheet loaded');
      assert.equal(await page.locator('.nf-message').evaluate(element => getComputedStyle(element).animationName), 'none', '404: reduced motion');
      assert.deepEqual(await page.locator('.nf-game span').allTextContents(), GAME_ORDER.slice(0, 4).map(gameName));
      assert.equal(await page.locator('.nf-cta').evaluate(element => element.href), localFile ? 'https://games.vanshul.com/' : `${base}/`);
      const heading = await page.locator('h1').boundingBox();
      const description = await page.locator('.nf-description').boundingBox();
      const button = await page.locator('.nf-cta').boundingBox();
      const gamesHeading = await page.locator('#games-title').boundingBox();
      assert(heading.y + heading.height <= description.y && description.y + description.height <= button.y && button.y + button.height <= gamesHeading.y, '404: content must not overlap');
      await page.keyboard.press('Tab');
      await page.keyboard.press('Tab');
      assert.equal(await page.locator('.nf-cta').evaluate(element => element === document.activeElement && getComputedStyle(element).outlineStyle === 'solid'), true, '404: keyboard recovery action');
      if (artifacts) await page.screenshot({ path: resolve(artifacts, `404-${width}-${localFile ? 'file' : 'http'}.png`), fullPage: true });
      assert.deepEqual(errors, [], '404: runtime errors');
      if (!localFile) {
        await page.locator('.nf-cta').click();
        await page.waitForURL(`${base}/`);
        assert.equal(await page.locator('.grid a.card').count(), 10);
      }
      console.log(`PASS 404 ${width}px ${localFile ? 'file' : 'HTTP'}: art, theme, focus, layout, recovery links`);
      await page.close();
    }
    await context.close();
  }
  for (const width of [1280, 390, 320]) {
    const context = await browser.newContext({ viewport: { width, height: 900 }, serviceWorkers: 'block' });
    await context.route('**/assets/vendor/supabase.js', route => route.fulfill({ contentType: 'text/javascript', body: 'export function createClient(){throw new Error("Cloud intentionally unavailable in offline browser test")}' }));
    await context.route('https://*.supabase.co/**', route => route.fulfill({ status: 204 }));
    const hub = await context.newPage();
    await hub.addInitScript(() => { Math.random = () => 0; });
    await hub.goto(base, { waitUntil: 'networkidle' });
    assert.equal(await hub.locator('.grid a.card').count(), 10);
    assert.deepEqual(await hub.locator('.grid a.card').evaluateAll(cards => cards.map(card => card.dataset.game)), GAME_ORDER.slice(0, 10));
    assert.equal(await hub.locator('input[type="search"], [role="search"]').count(), 0);
    await hub.locator('#randomBtn').click();
    await hub.waitForURL(`${base}/hue-hunt/`);
    await hub.goBack({ waitUntil: 'networkidle' });
    assert.equal(await hub.locator('.grid a.card:visible').count(), 10);
    assert.deepEqual(await hub.locator('.grid a.card:visible').evaluateAll(cards => cards.map(card => card.dataset.game)), GAME_ORDER.slice(0, 10));
    assert.equal(await hub.evaluate(() => document.documentElement.scrollWidth > innerWidth), false, `hub: overflow at ${width}`);
    for (const image of await hub.locator('.card-art img').all()) {
      await image.scrollIntoViewIfNeeded();
      await image.evaluate(image => image.decode());
    }
    assert.equal(await hub.evaluate(() => [...document.images].some(image => !image.complete || !image.naturalWidth)), false, 'hub: broken art');
    if (artifacts) await hub.screenshot({ path: resolve(artifacts, `hub-${width}.png`), fullPage: true });
    await hub.locator('a[href="/privacy/"]').click();
    assert.equal(await hub.locator('#analytics-enabled').count(), 1);
    console.log(`PASS hub ${width}px: no search, fixed order, random, art, layout, privacy navigation`);
    await hub.close();
    {
      const page = await context.newPage();
      const errors = [];
      page.on('pageerror', error => errors.push(error.message));
      page.on('response', response => { if (response.url().startsWith(base) && response.status() >= 400) errors.push(`${response.status()} ${response.url()}`); });
      await page.goto(`${base}/`, { waitUntil: 'networkidle' });
      const party = page.locator('.party-card');
      assert.equal(await party.getAttribute('href'), 'https://mafia.vanshul.com/', 'hub: Play with friends banner links to Mafia');
      const box = await party.boundingBox();
      const firstCard = await page.locator('.grid a.card').first().boundingBox();
      assert(box.y + box.height <= firstCard.y, 'hub: Mafia is featured above the grid');
      // The banner points at the production domain; exercise the same page locally.
      await page.goto(`${base}/mafia/`);
      errors.length = 0; // the hub's own offline auth bail-out is not Mafia's concern
      await page.locator('#entry[data-mode="host"]').waitFor();
      assert.equal(await page.locator('input[name="mode"]').count(), 2);
      await page.locator('[data-tab="join"]').click();
      await page.locator('#code').fill('ab1cd!e');
      assert.equal(await page.locator('#code').inputValue(), 'ABCDE');
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false, `mafia: overflow at ${width}`);
      const about = await page.locator('.about').boundingBox();
      assert(about.y >= 900 - 1, 'mafia: About stays below the first screen so screen changes cannot shift it');
      for (const room of ['?room=ABCDE', '']) {
        await page.goto(`${base}/mafia/${room}`, { waitUntil: 'networkidle' });
        await page.locator('#entry').waitFor();
      }
      await page.locator('#name').fill('Asha');
      await page.locator('button[type="submit"]').click();
      await page.locator('#toast:not(:empty)').waitFor();
      if (artifacts) await page.screenshot({ path: resolve(artifacts, `mafia-${width}.png`), fullPage: true });
      assert.deepEqual(errors, [], `mafia ${width}: runtime errors`);
      console.log(`PASS mafia ${width}px: hub banner, home, join input, offline error, layout`);
      await page.close();
    }
    for (const game of games) {
      const page = await context.newPage();
      if (game === '2048') await page.addInitScript(() => { Math.random = () => 0.5; });
      if (game === 'sprint') await page.addInitScript(() => {
        let seed = 42;
        Math.random = () => {
          seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
          return seed / 4294967296;
        };
      });
      const errors = [];
      page.on('pageerror', error => errors.push(error.message));
      page.on('response', response => { if (response.url().startsWith(base) && response.status() >= 400) errors.push(`${response.status()} ${response.url()}`); });
      await page.goto(`${base}/${game}/`, { waitUntil: 'networkidle' });
      assert((await page.locator('#app').innerText()).trim().length > 20, `${game}: empty application`);
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false, `${game}: horizontal overflow at ${width}`);
      assert.equal(await page.evaluate(() => [...document.images].some(image => !image.complete || !image.naturalWidth)), false, `${game}: broken image`);
      assert.equal(await page.evaluate(() => [...document.querySelectorAll('canvas')].some(canvas => {
        if (!canvas.width || !canvas.height) return false;
        const context = canvas.getContext('2d');
        return context && !context.getImageData(0, 0, canvas.width, canvas.height).data.some((value, index) => index % 4 === 3 && value > 0);
      })), false, `${game}: blank canvas`);
      // How to play fills the left gutter on wide screens; elsewhere it stays quiet.
      const railsOn = await page.locator('body').evaluate(el => el.classList.contains('rails-on'));
      const aboutOpen = await page.locator('.about details').getAttribute('open') !== null;
      assert.equal(aboutOpen, railsOn, `${game}: About should start ${railsOn ? 'open beside the game' : 'collapsed'}`);
      if (railsOn) {
        const [top, about, rail] = await Promise.all(['.topbar', '.about', '.rail'].map(sel => page.locator(sel).boundingBox()));
        assert(Math.abs(about.y - top.y) <= 2 && Math.abs(rail.y - top.y) <= 2, `${game}: side panels align with the header`);
      }
      const [titleBox, barBox] = await Promise.all([page.locator('.topbar > .title').boundingBox(), page.locator('.topbar').boundingBox()]);
      if (width >= 390) assert(Math.abs(titleBox.x + titleBox.width / 2 - (barBox.x + barBox.width / 2)) <= 2, `${game}: title is centred in the header`);
      await page.locator('.about summary').click();
      assert.equal(await page.locator('.about details').getAttribute('open') !== null, !aboutOpen, `${game}: About did not toggle`);
      if (railsOn) {
        assert.equal(await page.evaluate(() => localStorage.getItem('arcade.about-closed')), '1', `${game}: closing How to play is remembered`);
        await page.locator('.about summary').click();
        assert.equal(await page.evaluate(() => localStorage.getItem('arcade.about-closed')), null, `${game}: reopening clears the preference`);
      }
      assert.equal(await page.locator('.rail .rail-game').count() > 0, true, `${game}: missing More games rail`);
      assert.equal(await page.locator('.rail-more').evaluate(el => el.open), false, `${game}: discovery starts collapsed`);
      await page.locator('.rail-more > summary').click();
      assert.equal(await page.locator('.rail-game').first().isVisible(), true, `${game}: discovery expands`);
      await page.locator('.rail-more > summary').evaluate(el => el.blur());
      if (game === '2048') {
        const before = await page.locator('#board').innerHTML();
        for (const key of ['ArrowLeft', 'ArrowUp', 'ArrowRight', 'ArrowDown']) await page.keyboard.press(key, { delay: 200 });
        assert.notEqual(await page.locator('#board').innerHTML(), before);
        await page.locator('#restart').click();
        assert.equal(await page.locator('.tile').count(), 2);
        const touch = await context.newCDPSession(page);
        await touch.send('Emulation.setTouchEmulationEnabled', { enabled: true });
        const board = await page.locator('#board').boundingBox();
        const area = await page.locator('#swipe-area').boundingBox();
        assert(Math.abs(area.x) < 1 && Math.abs(area.width - width) < 1, '2048: swipe area spans viewport');
        assert.equal(await page.locator('#swipe-area').evaluate(element => getComputedStyle(element).touchAction), 'pinch-zoom');
        for (const selector of ['.topbar', '.about']) {
          assert.equal(await page.locator(selector).evaluate(element => getComputedStyle(element).touchAction), 'auto');
        }
        const starts = [
          { x: board.x / 2, y: board.y + board.height / 2 },
          { x: (board.x + board.width + width) / 2, y: board.y + board.height / 2 },
          { x: width / 2, y: board.y + board.height + 60 },
        ];
        for (const start of starts) {
          assert.equal(await page.evaluate(({ x, y }) => document.elementFromPoint(x, y)?.id, start), 'swipe-area');
          await touch.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [start] });
          await touch.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ ...start, y: start.y + 60 }] });
          await touch.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
          await page.waitForFunction(() => document.querySelectorAll('.tile').length === 3);
          await page.locator('#restart').click();
        }
        await touch.detach();
        console.log(`PASS 2048 ${width}px: real touch swipes beside and below the board`);
      }
      if (game === 'sprint') {
        await page.locator('#mute').click();
        const typing = await page.evaluate(() => {
          const field = document.querySelector('#field');
          const stream = document.querySelector('#stream');
          const enter = value => {
            field.value = value;
            field.dispatchEvent(new Event('input', { bubbles: true }));
          };
          for (let index = 0; index < 40; index++) {
            enter(stream.querySelector('.current').textContent + ' ');
          }
          const current = stream.querySelector('.current');
          const target = current.textContent;
          const observer = new MutationObserver(() => {});
          observer.observe(stream, { childList: true, subtree: true });
          const durations = [];
          for (let index = 0; index < 200; index++) {
            const start = performance.now();
            enter(target.slice(0, index % 2 + 1));
            durations.push(performance.now() - start);
          }
          const records = observer.takeRecords();
          observer.disconnect();
          durations.sort((first, second) => first - second);
          const active = stream.querySelector('.current');
          const bounds = active.getBoundingClientRect();
          const viewport = stream.getBoundingClientRect();
          return {
            inputs: durations.length,
            streamReplacements: records.filter(record => record.target === stream).length,
            nodesAdded: records.reduce((total, record) => total + record.addedNodes.length, 0),
            medianMs: durations[100],
            p95Ms: durations[190],
            currentPreserved: current === active,
            currentVisible: bounds.top >= viewport.top && bounds.bottom <= viewport.bottom,
          };
        });
        console.log(`Sprint typing ${width}px: ${JSON.stringify(typing)}`);
        assert.equal(typing.streamReplacements, 0, 'Sprint: character input must not rebuild the stream');
        assert(typing.currentPreserved, 'Sprint: current word node stays mounted');
        assert(typing.currentVisible, 'Sprint: current word remains visible after scrolling');
        await page.locator('#restart').click();
        assert.equal(await page.locator('.w.done').count(), 0);
      }
      const image = await page.screenshot(artifacts ? { path: resolve(artifacts, `${game}-${width}.png`), fullPage: true } : { fullPage: true });
      const pixels = await sharp(image).stats();
      assert(pixels.channels.some(channel => channel.stdev > 1), `${game}: blank screenshot`);
      assert.deepEqual(errors, [], `${game} ${width}: runtime errors`);
      console.log(`PASS ${game} ${width}px: loaded, assets, layout, about, pixels`);
      await page.close();
    }
    const privacy = await context.newPage();
    let beacons = 0;
    privacy.on('request', request => { if (/\/(arcade_events|rpc\/arcade_track)/.test(request.url())) beacons++; });
    await privacy.goto(`${base}/privacy/`, { waitUntil: 'networkidle' });
    assert.equal(await privacy.evaluate(() => document.documentElement.scrollWidth > innerWidth), false, `privacy: overflow at ${width}`);
    if (artifacts) await privacy.screenshot({ path: resolve(artifacts, `privacy-${width}.png`), fullPage: true });
    await privacy.locator('#analytics-enabled').uncheck();
    await privacy.reload({ waitUntil: 'networkidle' });
    assert.equal(await privacy.locator('#analytics-enabled').isChecked(), false);
    await privacy.goto(`${base}/wordle/`, { waitUntil: 'networkidle' });
    assert.equal(beacons, 0, 'Opt-out must prevent analytics network traffic');
    assert.equal(await privacy.evaluate(() => localStorage.getItem('arcade.vid')), null);
    console.log(`PASS privacy ${width}px: persistent opt-out, no beacons`);
    await context.close();
  }
  for (const width of [1280, 390, 320]) {
    const context = await browser.newContext({ viewport: { width, height: 900 }, serviceWorkers: 'block' });
    await context.route('**/assets/vendor/supabase.js', route => route.fulfill({
      contentType: 'text/javascript',
      body: `export function createClient() { return { auth: {
        getSession: async () => ({ data: { session: location.pathname === '/stats/' ? { user: { id: 'browser-owner' } } : null } }),
        onAuthStateChange: () => ({ data: { subscription: { unsubscribe() {} } } }),
        signInWithOAuth: async () => {
          globalThis.oauthAttempts = (globalThis.oauthAttempts || 0) + 1;
          return { error: new Error('Test-only auth outage') };
        }
      }, rpc: async (name, args) => ({ data: name === 'arcade_leaderboard'
        ? Object.fromEntries([...args.p_games].reverse().map(slug => [slug, { top: [
            { rank: 1, best: 20, display_name: 'First' },
            { rank: 2, best: 10, display_name: 'Second' }
          ] }]))
        : name === 'arcade_product_stats' ? {
            days: args.p_days || 90, events: 42, sessions: 8, first_event: '2026-12-15T00:00:00Z',
            per_game: [{ game: 'mafia', views: 10, sessions: 8, starts: 6, completions: 5, seconds: 900 }],
            counts: [{ game: 'mafia', event: 'avatar_use', detail: 'cast-v2', value: 19, events: 4, sessions: 3 }],
            devices: [{ device: 'phone', views: 10 }], sources: [{ source: 'direct', views: 10 }]
          }
        : { total_visits: 10, unique_visitors: 2, total_plays: 1000, visits_today: 1, plays_today: 2,
            per_game: [{ game: 'flashmath', plays: args.p_days ? 1 : 999 }, { game: 'hue-hunt', plays: args.p_days ? 999 : 1 }] }
      }) }; }`,
    }));
    await context.addInitScript(() => {
      Math.random = () => 0;
      localStorage.setItem('arcade.analytics.disabled', '1');
      localStorage.setItem('word.v1', JSON.stringify({ practiceBest: 5 }));
    });
    const page = await context.newPage();
    await page.goto(base, { waitUntil: 'networkidle' });
    await page.locator('#lbBtn').click();
    await page.locator('.lb-game').first().waitFor();
    assert.deepEqual(await page.locator('.lb-game').evaluateAll(sections => sections.map(section => section.dataset.game)), GAME_ORDER.slice(0, 10));
    await page.locator('.lb-game summary').first().click();
    assert.deepEqual(await page.locator('.lb-game').first().locator('.lb-who').allTextContents(), ['First', 'Second']);
    if (artifacts) await page.screenshot({ path: resolve(artifacts, `leaderboard-${width}.png`), fullPage: true });
    await page.goto(`${base}/stats/`, { waitUntil: 'networkidle' });
    await page.locator('.row').first().waitFor();
    assert.deepEqual(await page.locator('.row .k b').allTextContents(), GAME_ORDER.map(gameName));
    await page.locator('.chip[data-days="1"]').click();
    await page.waitForFunction(() => document.querySelector('.chip.on')?.getAttribute('data-days') === '1');
    assert.deepEqual(await page.locator('.row .k b').allTextContents(), GAME_ORDER.map(gameName));
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false, `stats: overflow at ${width}`);
    const updated = await page.locator('.upd').boundingBox();
    const signout = await page.locator('#out').boundingBox();
    if (width > 560) assert.ok(signout.x - updated.x - updated.width >= 12, `stats: timestamp/sign-out spacing at ${width}`);
    else assert.ok(signout.y >= updated.y + updated.height, `stats: actions wrap below timestamp at ${width}`);
    assert.equal(await page.locator('section').filter({ has: page.locator('h2', { hasText: 'Avatar adoption' }) }).locator('tbody tr').count(), 25);
    if (artifacts) await page.screenshot({ path: resolve(artifacts, `stats-${width}.png`), fullPage: true });
    console.log(`PASS fixed order ${width}px: leaderboard sections, player ranks, stats range changes`);
    await page.goto(`${base}/word/`, { waitUntil: 'networkidle' });
    await page.locator('[data-tab="practice"]').click();
    for (let round = 0; round < 3; round++) {
      await page.locator('#options .option').first().click();
      if (round < 2) await page.locator('#p-next').click();
    }
    const signIn = page.locator('#overlay.show .cloud-signin');
    await signIn.waitFor({ state: 'visible' });
    assert.equal(await signIn.getAttribute('onclick'), null);
    for (let attempt = 1; attempt <= 2; attempt++) {
      await signIn.click();
      await page.waitForFunction(expected => globalThis.oauthAttempts === expected &&
        document.querySelector('.cloud-signin')?.textContent.includes('Sign-in failed'), attempt);
      assert.equal(await signIn.isEnabled(), true);
    }
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false);
    if (artifacts) await page.screenshot({ path: resolve(artifacts, `signin-${width}.png`), fullPage: true });
    console.log(`PASS sign-in ${width}px: local event handler, visible failure, retry, no redirect`);
    await context.close();
  }
  const offlineContext = await browser.newContext();
  await offlineContext.addInitScript(() => localStorage.setItem('arcade.analytics.disabled', '1'));
  const offlinePage = await offlineContext.newPage();
  await offlinePage.goto(`${base}/2048/`, { waitUntil: 'networkidle' });
  await offlinePage.evaluate(async () => { await navigator.serviceWorker.ready; });
  await offlinePage.reload({ waitUntil: 'networkidle' });
  await offlinePage.waitForFunction(async () => {
    const urls = (await (await caches.open('arcade-v3')).keys()).map(request => request.url);
    return urls.some(url => url.endsWith('/2048/')) && urls.some(url => /\/2048\/assets\/.*\.js$/.test(url));
  });
  const privateRequests = await offlinePage.evaluate(async () => {
    const requests = [
      new Request(`${location.origin}/2048/?code=test-only`),
      new Request(`${location.origin}/2048/?access_token=test-only`),
      new Request(`${location.origin}/2048/?privacy-check=auth`, { headers: { Authorization: 'Bearer test-only' } }),
      new Request(`${location.origin}/2048/?privacy-check=no-store`, { cache: 'no-store' }),
    ];
    const results = [];
    for (const request of requests) {
      const response = await fetch(request);
      await response.text();
      results.push({ status: response.status, cached: !!(await caches.match(request)) });
    }
    return results;
  });
  assert.deepEqual(privateRequests, Array.from({ length: 4 }, () => ({ status: 200, cached: false })));
  console.log('PASS service worker: callback and private requests bypass offline storage');
  const updatePage = await offlineContext.newPage();
  await updatePage.goto(`${base}/wordle/`, { waitUntil: 'networkidle' });
  await updatePage.keyboard.type('cra');
  const guessBeforeUpdate = await updatePage.locator('#board').innerText();
  assert(guessBeforeUpdate.includes('C'), 'Wordle: typed guess before update');
  await updatePage.evaluate(async () => {
    globalThis.updateMarker = true;
    const controlled = new Promise(resolve => navigator.serviceWorker.addEventListener('controllerchange', resolve, { once: true }));
    await navigator.serviceWorker.register('/sw.js?test-update=1', { updateViaCache: 'none' });
    await controlled;
  });
  assert.equal(await updatePage.evaluate(() => globalThis.updateMarker), true, 'Worker installation must not reload the page');
  assert.equal(await updatePage.locator('#board').innerText(), guessBeforeUpdate, 'Wordle guess survives worker installation');
  console.log('PASS service worker: installing an update preserves the active Wordle guess');
  await updatePage.close();
  await offlineContext.setOffline(true);
  await offlinePage.reload({ waitUntil: 'networkidle' });
  assert.equal(await offlinePage.locator('.tile').count(), 2);
  const offlineBoard = await offlinePage.locator('#board').innerHTML();
  for (const key of ['ArrowLeft', 'ArrowUp', 'ArrowRight', 'ArrowDown']) await offlinePage.keyboard.press(key, { delay: 200 });
  assert.notEqual(await offlinePage.locator('#board').innerHTML(), offlineBoard);
  console.log('PASS service worker: previously visited game loads and plays offline');
  await offlineContext.close();
} finally {
  await browser?.close();
  await new Promise(resolve => server.close(resolve));
}