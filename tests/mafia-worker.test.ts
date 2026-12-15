import { afterEach, describe, expect, it, vi } from 'vitest';
import worker from '../workers/mafia-redirect/worker.js';

const upstream = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
  const url = typeof input === 'string' ? input : input instanceof URL ? input.href : input.url;
  const html = url.endsWith('/mafia/') || url.includes('/mafia/?');
  return new Response(html ? '<html></html>' : 'asset', {
    headers: { 'content-type': html ? 'text/html; charset=utf-8' : 'text/javascript', 'x-github-request-id': 'abc', 'last-modified': 'Mon, 14 Dec 2026 10:00:00 GMT' },
  });
});
vi.stubGlobal('fetch', upstream);
afterEach(() => upstream.mockClear());

const get = (url: string, init?: RequestInit) => worker.fetch(new Request(url, init));
const target = () => {
  const [input] = upstream.mock.calls.at(-1)!;
  return typeof input === 'string' ? input : (input as Request).url;
};

describe('mafia.vanshul.com worker', () => {
  it('serves the game itself at the root, keeping invite codes', async () => {
    const res = await get('https://mafia.vanshul.com/?room=ABCDE');
    expect(res.status).toBe(200);
    expect(target()).toBe('https://games.vanshul.com/mafia/?room=ABCDE');
    expect(res.headers.get('link')).toBe('<https://mafia.vanshul.com/>; rel="canonical"');
    expect(res.headers.get('x-frame-options')).toBe('DENY');
    expect(res.headers.get('x-github-request-id')).toBeNull();
    expect((upstream.mock.calls.at(-1)![1] as RequestInit).headers).toBeInstanceOf(Headers);
  });

  it('proxies the assets the page needs from the arcade', async () => {
    for (const path of ['/mafia/assets/template-abc.js', '/mafia/voice/night.m4a', '/assets/register-sw.js?v=2', '/sw.js', '/mafia/icon.svg']) {
      const res = await get(`https://mafia.vanshul.com${path}`);
      expect(res.status, path).toBe(200);
      expect(target()).toBe(`https://games.vanshul.com${path}`);
    }
  });

  it('collapses duplicate page URLs onto the root and sends other paths to the arcade', async () => {
    for (const path of ['/mafia/', '/mafia', '/index.html', '/mafia/index.html']) {
      const res = await get(`https://mafia.vanshul.com${path}?room=XYZAB`);
      expect(res.status, path).toBe(301);
      expect(res.headers.get('location')).toBe('https://mafia.vanshul.com/?room=XYZAB');
    }
    const other = await get('https://mafia.vanshul.com/wordle/');
    expect(other.status).toBe(301);
    expect(other.headers.get('location')).toBe('https://games.vanshul.com/wordle/');
    expect(upstream).not.toHaveBeenCalled();
  });

  it('publishes robots, a sitemap and llms.txt for its own host', async () => {
    const robots = await (await get('https://mafia.vanshul.com/robots.txt')).text();
    expect(robots).toContain('Sitemap: https://mafia.vanshul.com/sitemap.xml');
    expect(robots).not.toMatch(/Disallow:\s*\//);
    const sitemap = await (await get('https://mafia.vanshul.com/sitemap.xml')).text();
    expect(sitemap).toContain('<loc>https://mafia.vanshul.com/</loc>');
    expect(sitemap).toContain('<lastmod>2026-12-14</lastmod>');
    expect((await get('https://mafia.vanshul.com/llms.txt')).status).toBe(200);
  });

  it('rejects writes', async () => {
    expect((await get('https://mafia.vanshul.com/', { method: 'POST' })).status).toBe(405);
  });

  it('moves the bare arcade page to the new domain but leaves open rooms alone', async () => {
    const res = await get('https://games.vanshul.com/mafia/');
    expect(res.status).toBe(301);
    expect(res.headers.get('location')).toBe('https://mafia.vanshul.com/');
    expect(upstream).not.toHaveBeenCalled();

    expect((await get('https://games.vanshul.com/mafia/?room=ABCDE')).status).toBe(200);
    expect((await get('https://games.vanshul.com/mafia/assets/x.js')).status).toBe(200);
    expect((await get('https://games.vanshul.com/mafia/', { headers: { 'x-mafia-proxy': '1' } })).status).toBe(200);
  });
});
