// @vitest-environment node
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { describe, expect, it, vi } from 'vitest';

function worker() {
  const handlers: Record<string, (event: any) => void> = {};
  const put = vi.fn().mockResolvedValue(undefined);
  const cached = new Response('cached page');
  const caches = {
    keys: vi.fn().mockResolvedValue(['arcade-v1', 'arcade-v2', 'arcade-v3', 'arcade-v4', 'arcade-v5', 'arcade-v6', 'another-app']),
    delete: vi.fn().mockResolvedValue(true),
    open: vi.fn().mockResolvedValue({ put }),
    match: vi.fn().mockResolvedValue(cached),
  };
  const fetch = vi.fn().mockResolvedValue(new Response('fresh page'));
  const navigationPreload = { enable: vi.fn().mockResolvedValue(undefined) };
  runInNewContext(readFileSync('sw.js', 'utf8'), {
    self: { location: { origin: 'https://games.vanshul.com' }, registration: { navigationPreload }, addEventListener: (type: string, handler: (event: any) => void) => { handlers[type] = handler; }, skipWaiting: vi.fn(), clients: { claim: vi.fn() } },
    caches, fetch, URL, Response, setTimeout, clearTimeout,
  });
  async function request(path = '/wordle/', options: { cache?: string; headers?: Headers; preloadResponse?: Promise<Response | undefined> } = {}) {
    let response!: Promise<Response>;
    const lifetime: Promise<unknown>[] = [];
    handlers.fetch({
      request: { method: 'GET', url: `https://games.vanshul.com${path}`, mode: path.endsWith('/') ? 'navigate' : 'cors', headers: options.headers ?? new Headers(), cache: options.cache },
      respondWith: (value: Promise<Response>) => { response = value; },
      waitUntil: (value: Promise<unknown>) => lifetime.push(value),
      preloadResponse: options.preloadResponse ?? Promise.resolve(undefined),
    });
    return { response: await response, lifetime };
  }
  return { handlers, caches, fetch, put, request, navigationPreload };
}

describe('service worker resilience', () => {
  it.each(['code', 'access_token', 'refresh_token', 'token_hash', 'id_token', 'error_description', 'CODE'])('does not intercept authentication parameter %s', async parameter => {
    const environment = worker();
    const result = await environment.request(`/?${parameter}=sensitive`);
    expect(result.response).toBeUndefined();
    expect(environment.fetch).not.toHaveBeenCalled();
    expect(environment.caches.match).not.toHaveBeenCalled();
    expect(environment.put).not.toHaveBeenCalled();
  });

  it.each([
    { cache: 'no-store' },
    { headers: new Headers({ Authorization: 'Bearer test-only' }) },
  ])('leaves private requests to the browser (%j)', async options => {
    const environment = worker();
    expect((await environment.request('/wordle/', options)).response).toBeUndefined();
    expect(environment.caches.match).not.toHaveBeenCalled();
    expect(environment.fetch).not.toHaveBeenCalled();
  });

  it.each([
    ['/mafia/voice/night.m4a', new Headers()],
    ['/assets/clip.bin', new Headers({ Range: 'bytes=0-' })],
  ])('leaves streamed media to the browser (%s)', async (path, headers) => {
    const environment = worker();
    expect((await environment.request(path as string, { headers: headers as Headers })).response).toBeUndefined();
    expect(environment.caches.match).not.toHaveBeenCalled();
    expect(environment.fetch).not.toHaveBeenCalled();
  });

  it.each(['no-store', 'private, max-age=600', 'max-age=0, no-store', 'private="cookie"'])('does not persist responses marked %s', async control => {
    const environment = worker();
    environment.caches.match.mockResolvedValueOnce(null);
    environment.fetch.mockResolvedValue(new Response('private page', { headers: { 'Cache-Control': control } }));
    expect(await (await environment.request()).response.text()).toBe('private page');
    expect(environment.put).not.toHaveBeenCalled();
  });
  it('does not replace an offline document with a server error', async () => {
    const environment = worker();
    environment.fetch.mockResolvedValue(new Response('server error', { status: 503 }));
    expect(await (await environment.request()).response.text()).toBe('cached page');
    expect(environment.put).not.toHaveBeenCalled();
  });

  it('returns a successful network document even when caching is unavailable', async () => {
    const environment = worker();
    environment.caches.match.mockResolvedValueOnce(null);
    environment.caches.open.mockRejectedValue(new Error('quota exceeded'));
    expect(await (await environment.request()).response.text()).toBe('fresh page');
  });

  it('does not cache a not-found document', async () => {
    const environment = worker();
    environment.caches.match.mockResolvedValueOnce(null);
    environment.fetch.mockResolvedValue(new Response('not found', { status: 404 }));
    expect((await environment.request()).response.status).toBe(404);
    expect(environment.put).not.toHaveBeenCalled();
  });

  it('only removes obsolete Arcade caches', async () => {
    const environment = worker();
    let complete!: Promise<unknown>;
    environment.handlers.activate({ waitUntil: (value: Promise<unknown>) => { complete = value; } });
    await complete;
    expect(environment.navigationPreload.enable).toHaveBeenCalledOnce();
    expect(environment.caches.delete.mock.calls).toEqual([['arcade-v1'], ['arcade-v2'], ['arcade-v3'], ['arcade-v4'], ['arcade-v5']]);
  });

  it('serves fresh documents first so new deploys are visible immediately', async () => {
    const environment = worker();
    const result = await environment.request('/wordle/');
    expect(await result.response.text()).toBe('fresh page');
    await Promise.all(result.lifetime);
    expect(environment.fetch).toHaveBeenCalledWith(expect.anything(), { cache: 'no-store' });
    expect(environment.put).toHaveBeenCalled();
  });

  it('falls back to the cached document when offline', async () => {
    const environment = worker();
    environment.fetch.mockRejectedValue(new TypeError('offline'));
    expect(await (await environment.request('/wordle/')).response.text()).toBe('cached page');
  });

  it('serves the cached document when the network is very slow and still refreshes it', async () => {
    vi.useFakeTimers();
    try {
      const environment = worker();
      let resolveFetch!: (response: Response) => void;
      environment.fetch.mockReturnValue(new Promise<Response>(resolve => { resolveFetch = resolve; }));
      const pending = environment.request('/wordle/');
      await vi.advanceTimersByTimeAsync(2500);
      const result = await pending;
      expect(await result.response.text()).toBe('cached page');
      resolveFetch(new Response('late page'));
      await Promise.all(result.lifetime);
      expect(environment.put).toHaveBeenCalled();
    } finally {
      vi.useRealTimers();
    }
  });

  it('uses a browser-preloaded navigation response instead of starting another fetch', async () => {
    const environment = worker();
    environment.caches.match.mockResolvedValueOnce(null);
    const result = await environment.request('/wordle/', {
      preloadResponse: Promise.resolve(new Response('preloaded page')),
    });
    expect(await result.response.text()).toBe('preloaded page');
    await Promise.all(result.lifetime);
    expect(environment.fetch).not.toHaveBeenCalled();
  });

  it('keeps the background revalidation alive after returning a cached asset', async () => {
    const environment = worker();
    const result = await environment.request('/assets/analytics.js?v=3');
    expect(await result.response.text()).toBe('cached page');
    expect(result.lifetime.length).toBeGreaterThan(0);
    await Promise.all(result.lifetime);
  });
});

function registration() {
  const events: Record<string, () => unknown> = {};
  const update = vi.fn().mockResolvedValue(undefined);
  const register = vi.fn().mockResolvedValue({ update });
  const navigator = { serviceWorker: { register }, onLine: true };
  const document = { hidden: false, addEventListener: (event: string, handler: () => unknown) => { events[event] = handler; } };
  const reload = vi.fn();
  const setInterval = vi.fn();
  runInNewContext(readFileSync('assets/register-sw.js', 'utf8'), {
    navigator, document, location: { reload }, setInterval,
    addEventListener: (event: string, handler: () => unknown) => { events[event] = handler; },
  });
  return { events, update, register, navigator, document, reload, setInterval };
}

describe('service worker registration lifecycle', () => {
  it('registers without reloading the page or attaching install-time reload handlers', async () => {
    const environment = registration();
    environment.events.load();
    await environment.register.mock.results[0].value;
    expect(environment.register).toHaveBeenCalledExactlyOnceWith('/sw.js', { updateViaCache: 'none' });
    expect(environment.setInterval).toHaveBeenCalledWith(expect.any(Function), 30 * 60 * 1000);
    expect(environment.reload).not.toHaveBeenCalled();
  });

  it('retries rejected registration and update requests without leaking rejections', async () => {
    const environment = registration();
    environment.register.mockRejectedValueOnce(new Error('offline'));
    await environment.events.online();
    await environment.events.online();
    expect(environment.register).toHaveBeenCalledTimes(2);
    environment.update.mockRejectedValueOnce(new Error('offline'));
    await environment.events.online();
    await environment.events.online();
    expect(environment.update).toHaveBeenCalledTimes(2);
    expect(environment.reload).not.toHaveBeenCalled();
  });

  it('skips hidden and offline checks and resumes when visible and online', async () => {
    const environment = registration();
    environment.document.hidden = true;
    await environment.events.visibilitychange();
    environment.document.hidden = false;
    environment.navigator.onLine = false;
    await environment.events.online();
    expect(environment.register).not.toHaveBeenCalled();
    environment.navigator.onLine = true;
    await environment.events.online();
    expect(environment.register).toHaveBeenCalledOnce();
  });

  it('coalesces simultaneous update triggers', async () => {
    const environment = registration();
    let finish!: (value: { update: typeof environment.update }) => void;
    environment.register.mockImplementationOnce(() => new Promise(resolve => { finish = resolve; }));
    const initial = environment.events.online();
    await environment.events.visibilitychange();
    await environment.events.online();
    expect(environment.register).toHaveBeenCalledOnce();
    finish({ update: environment.update });
    await initial;
    await environment.events.online();
    expect(environment.update).toHaveBeenCalledOnce();
  });

  it('does nothing when service workers are unsupported', () => {
    const addEventListener = vi.fn();
    runInNewContext(readFileSync('assets/register-sw.js', 'utf8'), { navigator: {}, addEventListener });
    expect(addEventListener).not.toHaveBeenCalled();
  });
});