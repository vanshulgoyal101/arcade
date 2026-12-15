import assert from 'node:assert/strict';
import { resolve } from 'node:path';

// Exercise the committed client without creating rooms or analytics in production.
export async function verifyMafiaNavigation(browser, base, artifacts) {
  for (const width of [320, 390, 768, 1280]) {
    for (const host of [false, true]) {
      const context = await browser.newContext({ viewport: { width, height: 900 }, serviceWorkers: 'block' });
      try {
        await context.addInitScript(() => {
          localStorage.setItem('arcade.analytics.disabled', '1');
          if (!sessionStorage.getItem('mafia-fixture')) {
            localStorage.setItem('mafia.v1', JSON.stringify({
              name: 'Asha', rooms: { ABCDE: '11111111-2222-3333-4444-555555555555' },
            }));
            sessionStorage.setItem('mafia-fixture', '1');
          }
          window.__copied = [];
          Object.defineProperty(navigator, 'clipboard', { configurable: true, value: {
            writeText: async (text) => { window.__copied.push(text); },
          } });
          Object.defineProperty(navigator, 'share', { configurable: true, value: undefined });
        });
        await context.route('**/assets/vendor/supabase.js', (route) => route.fulfill({
          contentType: 'text/javascript',
          body: `export function createClient() {
            return {
              rpc: (name, args) => window.__mafiaRpc(name, args),
              channel: () => ({ on() { return this; }, subscribe() {}, send: async () => {} }),
              removeChannel: async () => {}
            };
          }`,
        }));
        const names = ['Asha', 'Bilal', 'Chen', 'Dev', 'Esme'];
        const view = {
          code: 'ABCDE', channel: '00000000-0000-0000-0000-000000000000',
          phase: 'lobby', round: 1, version: 1, moderated: false,
          settings: { day: 180, night: 45, vote: 60, reveal: true },
          winner: null, now: Date.now(), deadline: null,
          me: { seat: 1, name: 'Asha', host, role: 'villager', alive: true },
          players: names.map((name, i) => ({
            seat: i + 1, name, host: host ? i === 0 : i === 1, role: null, alive: true, online: true,
          })),
          actions: [], votes: [], checks: [], log: [],
        };
        const page = await context.newPage();
        const errors = [];
        const calls = [];
        page.on('pageerror', (error) => errors.push(error.message));
        await page.exposeFunction('__mafiaRpc', (name) => {
          calls.push(name);
          if (name === 'mafia_state') return { data: { ...view, now: Date.now() }, error: null };
          if (name === 'mafia_leave') return { data: null, error: null };
          throw new Error(`Unexpected room mutation: ${name}`);
        });

        await page.goto(`${base}/mafia/`);
        await page.locator('#entry').waitFor();
        assert.equal(calls.length, 0, 'home must not auto-enter a saved room');
        for (const phase of ['lobby', 'night', 'day', 'vote', 'over']) {
          view.phase = phase;
          view.version++;
          view.winner = phase === 'over' ? 'town' : null;
          await page.locator('[data-action="rejoin"][data-code="ABCDE"]').click();
          await page.locator(`body[data-phase="${phase}"]`).waitFor();
          if (phase === 'day') {
            await page.reload();
            await page.locator('body[data-phase="day"]').waitFor();
          }
          if (await page.locator('#reveal-ok').isVisible()) await page.locator('#reveal-ok').click();
          for (const selector of ['#back', '[data-action="copy-code"]', '[data-action="share"]']) {
            const button = page.locator(selector);
            const box = await button.boundingBox();
            assert(box && box.x >= 0 && box.x + box.width <= width && box.height >= 44,
              `${phase} ${width}px: ${selector} must fit and have a 44px touch target`);
          }
          assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false,
            `${phase} ${width}px: no horizontal overflow`);
          if (['night', 'day', 'vote'].includes(phase)) {
            const cues = await page.locator('.cues .cue').evaluateAll((els) => els.map((el) => {
              const r = el.getBoundingClientRect();
              return { text: el.textContent.trim(), fits: r.left >= 0 && r.right <= innerWidth && r.height <= 44 };
            }));
            assert(cues.length >= 2 && cues.every((c) => c.text && c.fits), `${phase} ${width}px: action cues must show on one line each`);
          }
          await page.locator('[data-action="copy-code"]').click();
          await page.waitForFunction(() => document.querySelector('#toast')?.textContent === 'Room code copied');
          assert.equal(await page.evaluate(() => window.__copied.at(-1)), 'ABCDE');
          await page.locator('[data-action="share"]').click();
          await page.waitForFunction(() => document.querySelector('#toast')?.textContent === 'Invite link copied');
          assert.equal(await page.evaluate(() => window.__copied.at(-1)), `${base}/mafia/?room=ABCDE`);
          if (artifacts && phase === 'day') {
            await page.screenshot({ path: resolve(artifacts, `mafia-room-${host ? 'host' : 'guest'}-${width}.png`), fullPage: true });
          }

          await page.locator('#back').click();
          await page.locator('#entry').waitFor();
          assert.equal(new URL(page.url()).search, '');
          assert.equal(await page.locator('#reveal').isVisible(), false);
          assert.equal(await page.locator('#reveal').textContent(), '');
          const before = calls.length;
          await page.reload();
          await page.locator('[data-action="rejoin"][data-code="ABCDE"]').waitFor();
          assert.equal(calls.length, before, 'refreshing home must not restore a room behind the user');
        }
        assert(calls.every((name) => name === 'mafia_state'), 'going home and rejoining must never remove or duplicate a seat');
        if (artifacts) {
          await page.screenshot({ path: resolve(artifacts, `mafia-recent-${host ? 'host' : 'guest'}-${width}.png`), fullPage: true });
        }
        await page.locator('[data-action="rejoin"]').click();
        await page.locator('[data-action="leave"]').click();
        assert.equal(calls.includes('mafia_leave'), false);
        await page.locator('[data-action="cancel-leave"]').click();
        await page.locator('[data-action="leave"]').click();
        await page.locator('[data-action="confirm-leave"]').click();
        await page.locator('#entry').waitFor();
        assert.equal(await page.locator('[data-action="rejoin"]').count(), 0);
        assert.equal(calls.filter((name) => name === 'mafia_leave').length, 1);
        assert.deepEqual(errors, []);
        console.log(`PASS Mafia ${width}px ${host ? 'host' : 'guest'}: five phases, copy/share, home/reload/rejoin, confirmed departure`);
      } finally {
        await context.close();
      }
    }
  }
}
