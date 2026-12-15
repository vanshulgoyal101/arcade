// @vitest-environment node
import { readFileSync } from 'node:fs';
import { randomUUID } from 'node:crypto';
import { JSDOM } from 'jsdom';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { createTestDatabase } from '../scripts/db-test.mjs';

const migration = readFileSync('supabase/migrations/20261215_product_analytics.sql', 'utf8');
const collector = readFileSync('assets/analytics.js', 'utf8');
const pages: JSDOM[] = [];
afterEach(() => { pages.splice(0).forEach(p => p.window.close()); });

function browser(optOut = false, url = 'https://mafia.vanshul.com/?room=SECRET') {
  const dom = new JSDOM('<input id="analytics-enabled" type="checkbox">', { url, runScripts: 'outside-only', pretendToBeVisual: true });
  pages.push(dom);
  const fetch = vi.fn().mockResolvedValue({ ok: true });
  Object.assign(dom.window, { fetch, AbortController });
  if (optOut) dom.window.localStorage.setItem('arcade.analytics.disabled', '1');
  dom.window.eval(collector);
  const track = (event: string, detail = '', value = 0) => {
    (dom.window as unknown as { arcadeTrack: (e: string, d: string, v: number) => void }).arcadeTrack(event, detail, value);
  };
  const flush = async () => {
    dom.window.dispatchEvent(new dom.window.Event('pagehide'));
    await new Promise(resolve => setImmediate(resolve));
    return fetch.mock.calls.filter(([url]) => url.endsWith('/arcade_track')).flatMap(([, opts]) => JSON.parse(opts.body).p_events);
  };
  return { dom, fetch, track, flush };
}

describe('product collector', () => {
  it('recognizes the Mafia origin and sends only bounded fields, not private URLs or input', async () => {
    const b = browser();
    b.track('avatar_select', 'cast-v2', 17);
    b.track('avatar_select', 'player-secret', 17);
    b.track('avatar_select', 'cast-v2', 25);
    const rows = await b.flush();
    expect(rows.map((x: { event: string }) => x.event)).toEqual(['page_view', 'avatar_select']);
    expect(rows.every((x: { game: string }) => x.game === 'mafia')).toBe(true);
    expect(Object.keys(rows[0]).sort()).toEqual(['id','session','game','event','detail','value','device'].sort());
    expect(JSON.stringify(rows)).not.toMatch(/SECRET|player-secret|https:|visitor|role/);
    expect(b.fetch.mock.calls.some(([url]) => url.endsWith('/arcade_events'))).toBe(false);
  });
  it('honors opt-out and discards a pending batch when consent changes', async () => {
    const a = browser(true);
    a.track('avatar_use', 'cast-v2', 1);
    expect(await a.flush()).toEqual([]);
    expect(a.dom.window.sessionStorage.getItem('arcade.telemetry.session')).toBeNull();
    const b = browser();
    const input = b.dom.window.document.querySelector<HTMLInputElement>('input')!;
    input.checked = false;
    input.dispatchEvent(new b.dom.window.Event('change'));
    expect(await b.flush()).toEqual([]);
    expect(b.dom.window.sessionStorage.getItem('arcade.telemetry.session')).toBeNull();
  });
  it.each(['doNotTrack', 'globalPrivacyControl'])('honors %s on every event', async key => {
    const b = browser();
    Object.defineProperty(b.dom.window.navigator, key, { value: key === 'doNotTrack' ? '1' : true });
    b.track('game_start');
    expect(await b.flush()).toEqual([]);
  });
  it('keeps sessions per tab, batches at 20, and reports a load only once', async () => {
    const b = browser();
    const session = b.dom.window.sessionStorage.getItem('arcade.telemetry.session');
    b.dom.window.eval(collector);
    for (let i = 0; i < 19; i++) b.track('avatar_picker');
    const rows = await b.flush();
    expect(rows).toHaveLength(20);
    expect(rows.every((r: { session: string }) => r.session === session)).toBe(true);
    expect(new Set(rows.map((r: { id: string }) => r.id)).size).toBe(20);
  });
  it('does not expose the collector on unknown or private pages', () => {
    const b = browser(false, 'https://games.vanshul.com/stats/');
    expect('arcadeTrack' in b.dom.window).toBe(false);
    expect(b.fetch).not.toHaveBeenCalled();
  });
  it('retries with the same event ids rather than counting a delivery twice', async () => {
    const b = browser();
    b.fetch.mockRejectedValueOnce(new Error('offline'));
    await b.flush();
    await b.flush();
    const requests = b.fetch.mock.calls.filter(([url]) => url.endsWith('/arcade_track'));
    expect(requests).toHaveLength(2);
    expect(requests[0][1].body).toBe(requests[1][1].body);
  });
  it('records only valid game setting enums, not arbitrary slider or input values', async () => {
    const b = browser(false, 'https://games.vanshul.com/sprint/');
    b.track('game_setting', 'duration', 60);
    b.track('game_setting', 'speed', 300);
    b.track('game_setting', 'typed-text', 123);
    expect((await b.flush()).filter((r: { event: string }) => r.event === 'game_setting')).toMatchObject([
      { game: 'sprint', detail: 'duration', value: 60 },
    ]);
  });
});

describe('product storage', () => {
  it('validates, deduplicates, caps, protects aggregates and expires records', async () => {
    const db = await createTestDatabase();
    const session = randomUUID();
    const event = (name = 'avatar_use', value = 2) => ({
      id: randomUUID(), session, game: 'mafia', event: name, detail: 'cast-v2', value, device: 'phone',
    });
    const send = (rows: object[]) => db.query('select arcade_track($1::jsonb) n', [JSON.stringify(rows)]);
    try {
      await db.exec(migration);
      await db.exec(migration);
      await db.exec('set role anon');
      const e = event();
      expect((await send([e])).rows).toEqual([{ n: 1 }]);
      expect((await send([e])).rows).toEqual([{ n: 0 }]);
      await expect(send([{ ...event(), room: 'ABCDE' }])).rejects.toThrow(/unsupported/);
      await expect(send([event('avatar_use', 25)])).rejects.toThrow(/unsupported/);
      await expect(send([{ ...event(), detail: 'name-or-token' }])).rejects.toThrow(/unsupported/);
      await expect(send([{ ...event(), game: 'wordle' }])).rejects.toThrow(/unsupported/);
      await expect(send(Array.from({ length: 21 }, () => event()))).rejects.toThrow(/batch/);
      await expect(db.query('select * from arcade_product_events')).rejects.toThrow(/permission denied/);
      await expect(db.query('select arcade_product_cleanup()')).rejects.toThrow(/permission denied/);
      await expect(db.query('select arcade_product_stats(7)')).rejects.toThrow(/permission denied/);
      await db.exec('reset role; set role authenticated');
      await expect(db.query('select arcade_product_stats(7)')).rejects.toThrow(/not authorized/);
      await db.exec("select set_config('request.jwt.claim.sub','a0c64b9b-7d84-45d4-8ef7-522a6b294b42',false)");
      const data = (await db.query('select arcade_product_stats(365) s')).rows[0].s;
      expect(data.days).toBe(90);
      expect(data.events).toBe(1);
      expect(data.counts[0]).toMatchObject({ event: 'avatar_use', value: 2, events: 1, sessions: 1 });
      await db.exec("reset role; update arcade_product_budget set used = 600 where bucket not like 'day:%'; set role anon");
      await expect(send([event()])).rejects.toThrow(/session budget/);
      await db.exec("reset role; update arcade_product_budget set used = 10000 where bucket like 'day:%'; set role anon");
      await expect(send([event()])).rejects.toThrow(/daily budget/);
      await db.exec("reset role; update arcade_product_events set ts=now()-interval '91 days'; select arcade_product_cleanup()");
      expect((await db.query('select count(*)::int n from arcade_product_events')).rows).toEqual([{ n: 0 }]);
    } finally { await db.close(); }
  }, 30000);
});
