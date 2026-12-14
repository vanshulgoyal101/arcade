import { describe, it, expect, beforeEach, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { mountRails, RAIL_GAMES, boardHtml } from '../shared/layout';
import type { GameBoard } from '../shared/cloud';

const board = vi.hoisted(() => ({ value: null as unknown }));
vi.mock('../shared/cloud', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../shared/cloud')>()),
  getLeaderboard: vi.fn(async () => board.value),
}));

function page(): void {
  document.body.className = '';
  document.body.innerHTML =
    '<div id="app"></div><section class="about"><details><summary>About</summary><div class="about-body"></div></details></section>';
}

describe('shared/layout side rails', () => {
  beforeEach(() => {
    localStorage.clear();
    board.value = null;
    page();
  });

  it('lists every other hub game, never the current one or hidden interval', () => {
    mountRails('sprint');
    const slugs = [...document.querySelectorAll<HTMLAnchorElement>('.rail-game')].map((a) => a.getAttribute('href'));
    expect(slugs).not.toContain('/sprint/');
    expect(slugs).not.toContain('/interval/');
    expect(slugs).not.toContain('/word/');
    expect(slugs).toHaveLength(RAIL_GAMES.length - 1);
    expect(document.querySelector('.about + .rail')).not.toBeNull();
  });

  it('shows the local best when one exists, otherwise the blurb', () => {
    localStorage.setItem('2048.v1', JSON.stringify({ best: 12345 }));
    mountRails('wordle');
    const meta = (slug: string) =>
      document.querySelector(`.rail-game[href="/${slug}/"] .rail-meta`)!;
    expect(meta('2048').textContent).toBe('Best 12,345 pts');
    expect(meta('2048').classList.contains('has-best')).toBe(true);
    expect(meta('echo').textContent).toBe('Repeat the pattern');
  });

  it('survives corrupt storage', () => {
    localStorage.setItem('2048.v1', '{not json');
    localStorage.setItem('echo.v2', JSON.stringify([1, 2, 3]));
    expect(() => mountRails('hue-hunt')).not.toThrow();
    expect(document.querySelectorAll('.rail-game').length).toBe(RAIL_GAMES.length - 1);
  });

  it('escapes control labels and splits alternative keys', () => {
    mountRails('2048', [['← / <b>', 'Do <i>it</i>']]);
    const card = document.querySelector('.rail-controls')!;
    expect(card.querySelectorAll('kbd')).toHaveLength(2);
    expect(card.querySelector('b, i')).toBeNull();
    expect(card.querySelector('dd')!.textContent).toBe('Do <i>it</i>');
  });

  it('mounts once and leaves About closed on narrow screens', () => {
    mountRails('echo');
    mountRails('echo');
    expect(document.querySelectorAll('.rail')).toHaveLength(1);
    expect(document.body.classList.contains('rails-on')).toBe(false);
    expect(document.querySelector('details')!.open).toBe(false);
    expect(localStorage.getItem('arcade.recent-game')).toBe('echo');
  });

  it('opens How to play beside the game on desktop and keeps the rail sections collapsed', () => {
    const width = vi.spyOn(document.documentElement, 'clientWidth', 'get').mockReturnValue(1440);
    const app = document.getElementById('app')!;
    vi.spyOn(app, 'getBoundingClientRect').mockReturnValue(new DOMRect(0, 0, 540, 800));
    try {
      mountRails('wordle', [['Enter', 'Submit']]);
      expect(document.body.classList.contains('rails-on')).toBe(true);
      const about = document.querySelector<HTMLDetailsElement>('.about details')!;
      expect(about.open).toBe(true);
      for (const selector of ['.rail-controls', '.rail-more']) {
        expect(document.querySelector<HTMLDetailsElement>(selector)!.open).toBe(false);
      }
      width.mockReturnValue(1024);
      dispatchEvent(new Event('resize'));
      expect(document.body.classList.contains('rails-on')).toBe(false);
      expect(about.open).toBe(false);
    } finally {
      vi.restoreAllMocks();
    }
  });

  it('remembers a closed How to play panel and preserves reader choices on resize', () => {
    const width = vi.spyOn(document.documentElement, 'clientWidth', 'get').mockReturnValue(1440);
    const app = document.getElementById('app')!;
    vi.spyOn(app, 'getBoundingClientRect').mockReturnValue(new DOMRect(0, 0, 540, 800));
    try {
      mountRails('wordle');
      const about = document.querySelector<HTMLDetailsElement>('.about details')!;
      const summary = about.querySelector('summary')!;
      summary.click();
      expect(about.open).toBe(false);
      expect(localStorage.getItem('arcade.about-closed')).toBe('1');
      width.mockReturnValue(1024);
      dispatchEvent(new Event('resize'));
      width.mockReturnValue(1440);
      dispatchEvent(new Event('resize'));
      expect(about.open).toBe(false);

      page();
      vi.spyOn(document.getElementById('app')!, 'getBoundingClientRect').mockReturnValue(new DOMRect(0, 0, 540, 800));
      mountRails('wordle');
      expect(document.querySelector<HTMLDetailsElement>('.about details')!.open).toBe(false);
      document.querySelector('summary')!.click();
      expect(localStorage.getItem('arcade.about-closed')).toBeNull();
    } finally {
      vi.restoreAllMocks();
    }
  });

  it('prefetches an in-game rail destination once on intent', () => {
    mountRails('echo');
    const link = document.querySelector<HTMLAnchorElement>('.rail-game')!;
    link.dispatchEvent(new Event('pointerenter'));
    link.dispatchEvent(new Event('focus'));
    const prefetches = document.querySelectorAll('link[rel="prefetch"]');
    expect(prefetches).toHaveLength(1);
    expect(prefetches[0].getAttribute('href')).toBe(link.getAttribute('href'));
  });

  it('keeps panel keyboard interaction away from game shortcuts without cancelling native actions', () => {
    mountRails('wordle');
    const shortcut = vi.fn();
    window.addEventListener('keydown', shortcut);
    try {
      for (const selector of ['.about summary', '.rail-more summary', '.rail-board .rail-all']) {
        const key = new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true });
        document.querySelector(selector)!.dispatchEvent(key);
        expect(key.defaultPrevented).toBe(false);
      }
      expect(shortcut).not.toHaveBeenCalled();
      document.querySelector('.rail-more summary')!.dispatchEvent(new KeyboardEvent('keydown', {
        key: 'Escape', bubbles: true,
      }));
      expect(shortcut).toHaveBeenCalledOnce();
    } finally {
      window.removeEventListener('keydown', shortcut);
    }
  });

  it('only links to games that exist in the repo', () => {
    for (const g of RAIL_GAMES) {
      expect(() => readFileSync(resolve(process.cwd(), g.slug, 'template.html'))).not.toThrow();
    }
  });

  it('links retired games to the whole hub board', () => {
    mountRails('word');
    expect(document.querySelector('.rail-board .rail-all')!.getAttribute('href')).toBe('/#leaderboard');
    expect(document.querySelectorAll('.rail-game')).toHaveLength(RAIL_GAMES.length);
  });

  it('keeps the board hidden when the backend is unreachable', async () => {
    mountRails('2048');
    await new Promise((r) => setTimeout(r, 0));
    expect(document.querySelector<HTMLElement>('.rail-board')!.hidden).toBe(true);
  });

  it('renders the game board and deep-links to the hub', async () => {
    board.value = {
      top: [
        { name: 'Ada', avatar: 'a:fox', best: 20480, rank: 1, you: false },
        { name: 'Me', avatar: null, best: 9000, rank: 2, you: true },
      ],
      mine: { name: 'Me', avatar: null, best: 9000, rank: 2, you: true },
      signedIn: true,
    } satisfies GameBoard;
    mountRails('2048');
    await new Promise((r) => setTimeout(r, 0));
    const card = document.querySelector<HTMLElement>('.rail-board')!;
    expect(card.hidden).toBe(false);
    expect(card.querySelectorAll('.rail-board-list li')).toHaveLength(2);
    expect(card.querySelector('.is-you .rail-you')).not.toBeNull();
    expect(card.querySelector('.rail-score')!.textContent).toBe('20,480 pts');
    expect(card.querySelector('.rail-all')!.getAttribute('href')).toBe('/#leaderboard=2048');
    expect(card.querySelector('.rail-signin')).toBeNull();
  });

  it('escapes hostile names and only loads Google photo avatars', () => {
    const html = boardHtml({
      top: [
        { name: '<img src=x onerror=alert(1)>', avatar: 'https://evil.example/t.png', best: 5, rank: 1, you: false },
        { name: 'G', avatar: 'https://lh3.googleusercontent.com/a/photo=s96', best: 4, rank: 2, you: false },
        { name: 'J', avatar: 'javascript:alert(1)', best: 3, rank: 3, you: false },
        { name: 'E', avatar: '🦊', best: 2, rank: 4, you: false },
      ],
      mine: null,
      signedIn: false,
    }, 'pts');
    const box = document.createElement('div');
    box.innerHTML = html;
    const imgs = [...box.querySelectorAll('img')].map((i) => i.getAttribute('src'));
    expect(imgs).toEqual(['https://lh3.googleusercontent.com/a/photo=s96']);
    expect(box.querySelector('.rail-who')!.textContent).toBe('<img src=x onerror=alert(1)>');
    expect(box.querySelector('.rail-signin')).not.toBeNull();
    expect(box.querySelector('.rail-av-emoji')!.textContent).toBe('🦊');
    expect(box.querySelectorAll('.rail-av-emoji')).toHaveLength(1);
  });

  it('shows the player\'s own rank below the top list', () => {
    const html = boardHtml({
      top: [{ name: 'Ada', avatar: null, best: 10, rank: 1, you: false }],
      mine: { name: 'Me', avatar: null, best: 2, rank: 42, you: true },
      signedIn: true,
    }, 'wpm');
    const box = document.createElement('div');
    box.innerHTML = html;
    const mine = box.querySelector('.rail-mine')!;
    expect(mine.querySelector('.rail-rank')!.textContent).toBe('42');
    expect(box.textContent).not.toContain('No scores yet');
  });

  it.each([false, true])('previews five players and expands the rest when it includes the player: %s', you => {
    const top = Array.from({ length: 10 }, (_, i) => ({
      name: `Player ${i + 1}`, avatar: null, best: 100 - i, rank: i + 1, you: you && i === 7,
    }));
    const box = document.createElement('div');
    box.innerHTML = boardHtml({ top, mine: you ? top[7] : null, signedIn: you }, 'pts');
    expect(box.querySelectorAll(':scope > .rail-board-list > li')).toHaveLength(5);
    const extra = box.querySelector<HTMLDetailsElement>('.rail-board-extra')!;
    expect(extra.open).toBe(you);
    expect(extra.querySelectorAll('li')).toHaveLength(5);
    expect(extra.querySelector('summary')!.textContent).toBe('View all top 10');
    expect(box.querySelectorAll('.is-you')).toHaveLength(you ? 1 : 0);
  });
});
