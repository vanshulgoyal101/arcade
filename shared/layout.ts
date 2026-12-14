// Fills the empty gutters around a game's narrow column. On wide screens the
// game's "About / how to play" section and a "More games" rail sit fixed in the
// side space (measured from #app, so no game's own layout changes). On tablets
// and phones the same rail flows below the game as a compact discovery grid.

import './layout.css';
import { localBest, getLeaderboard, signIn, SCORE_SAVED_EVENT, type GameBoard, type BoardRow } from './cloud';
import { AVATAR_SVG } from './avatars';
import {
  ICON_2048, ICON_CHROMATIC, ICON_DIGIT_SPAN, ICON_ECHO, ICON_FLASH, ICON_FLASHMATH,
  ICON_HUE_HUNT, ICON_SPRINT, ICON_WHERE, ICON_WORDLE,
} from './icons';

// The rail is decorative: a storage or module failure must never break the game.
function safeBest(slug: string): number {
  try {
    return localBest(slug);
  } catch {
    return 0;
  }
}

interface RailGame { slug: string; name: string; blurb: string; accent: string; unit: string; icon: string }

// Hub order and accents (assets/style.css); `word` and `interval` are retired
// from the hub, so they aren't promoted here either.
export const RAIL_GAMES: readonly RailGame[] = [
  { slug: 'hue-hunt', name: 'Hue Hunt', blurb: 'Spot the odd shade', accent: '#fb7185', unit: 'pts', icon: ICON_HUE_HUNT },
  { slug: 'wordle', name: 'Wordle', blurb: 'Unlimited five-letter words', accent: '#6aaa64', unit: 'streak', icon: ICON_WORDLE },
  { slug: 'where', name: 'Where', blurb: 'Flags & capitals quiz', accent: '#60a5fa', unit: 'pts', icon: ICON_WHERE },
  { slug: '2048', name: '2048', blurb: 'Slide and merge tiles', accent: '#f0a04b', unit: 'pts', icon: ICON_2048 },
  { slug: 'echo', name: 'Echo', blurb: 'Repeat the pattern', accent: '#2dd4bf', unit: 'lvl', icon: ICON_ECHO },
  { slug: 'chromatic', name: 'Chromatic', blurb: 'Mix the target colour', accent: '#fbbf24', unit: 'pts', icon: ICON_CHROMATIC },
  { slug: 'flash', name: 'Flash', blurb: 'Speed-reading trainer', accent: '#a78bfa', unit: 'wpm', icon: ICON_FLASH },
  { slug: 'sprint', name: 'Sprint', blurb: 'Typing speed test', accent: '#38bdf8', unit: 'wpm', icon: ICON_SPRINT },
  { slug: 'digit-span', name: 'Digit Span', blurb: 'How many digits can you hold?', accent: '#34d399', unit: 'span', icon: ICON_DIGIT_SPAN },
  { slug: 'flashmath', name: 'Flash Math', blurb: 'Rapid mental arithmetic', accent: '#fb923c', unit: 'pts', icon: ICON_FLASHMATH },
];

// Units for the current game's board, including the retired games.
const RAIL_UNITS: Record<string, string> = {
  ...Object.fromEntries(RAIL_GAMES.map((g) => [g.slug, g.unit])),
  word: 'pts',
  interval: 'pts',
};

export type Controls = ReadonlyArray<readonly [keys: string, action: string]>;

const GAP = 32; // space between the game column and a rail
const RAIL_MIN = 280; // leave room for player names beside scores
const RECENT_GAME_KEY = 'arcade.recent-game';
const ABOUT_CLOSED_KEY = 'arcade.about-closed';

function escapeHtml(s: string): string {
  return s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);
}

function railHtml(current: string, controls: Controls): string {
  const games = RAIL_GAMES.filter((g) => g.slug !== current)
    .map((g) => {
      const best = safeBest(g.slug);
      const meta = best > 0 ? `Best ${best.toLocaleString('en-US')} ${g.unit}` : g.blurb;
      return (
        `<li><a class="rail-game" href="/${g.slug}/" style="--accent:${g.accent}">` +
        `<span class="rail-icon" aria-hidden="true">${g.icon}</span>` +
        `<span class="rail-text"><span class="rail-name">${escapeHtml(g.name)}</span>` +
        `<span class="rail-meta${best > 0 ? ' has-best' : ''}">${escapeHtml(meta)}</span></span></a></li>`
      );
    })
    .join('');
  const keys = controls.length
    ? `<details class="rail-card rail-controls">` +
      `<summary>Keyboard shortcuts</summary><dl>` +
      controls.map(([k, action]) =>
        `<div><dt>${k.split(' / ').map((key) => `<kbd>${escapeHtml(key)}</kbd>`).join('<span class="rail-or">/</span>')}</dt>` +
        `<dd>${escapeHtml(action)}</dd></div>`).join('') +
      `</dl></details>`
    : '';
  return (
    `<section class="rail-card rail-board" aria-labelledby="rail-board-title" aria-busy="true" hidden>` +
    `<h2 id="rail-board-title">Top players</h2><div class="rail-board-body"></div>` +
    `<a class="rail-all" href="/#leaderboard${RAIL_GAMES.some((g) => g.slug === current) ? `=${current}` : ''}">Full leaderboard →</a></section>` +
    keys +
    `<details class="rail-card rail-more">` +
    `<summary>More games</summary><nav aria-label="More games"><ul>${games}</ul>` +
    `<a class="rail-all" href="/">All games &amp; leaderboard →</a></nav></details>`
  );
}

// Mirrors public.arcade_safe_avatar(): only Google profile photos load remotely.
const GOOGLE_PHOTO = /^https:\/\/lh[3-6]\.googleusercontent\.com\/[A-Za-z0-9._~/=+%-]+$/;

function avatarHtml(row: BoardRow): string {
  const a = row.avatar;
  if (typeof a === 'string' && a.length <= 512 && GOOGLE_PHOTO.test(a)) {
    return `<img class="rail-av" src="${escapeHtml(a)}" alt="" loading="lazy" referrerpolicy="no-referrer" />`;
  }
  // Short emoji avatars (non-ASCII only, as the database enforces) render as text.
  if (typeof a === 'string' && a && a.length <= 16 && !/[\x00-\x7f]/.test(a)) {
    return `<span class="rail-av rail-av-emoji" aria-hidden="true">${escapeHtml(a)}</span>`;
  }
  const id = typeof a === 'string' && a.slice(0, 2) === 'a:' ? a.slice(2) : 'panda';
  const svg = Object.prototype.hasOwnProperty.call(AVATAR_SVG, id) ? AVATAR_SVG[id] : AVATAR_SVG.panda;
  return `<span class="rail-av" aria-hidden="true"><svg viewBox="0 0 64 64" width="100%" height="100%">${svg}</svg></span>`;
}

function boardRowHtml(row: BoardRow, unit: string, extra = ''): string {
  return (
    `<li class="${row.you ? 'is-you' : ''}${extra}">` +
    `<span class="rail-rank${row.rank <= 3 ? ` rail-medal m${row.rank}` : ''}">${row.rank}</span>` +
    avatarHtml(row) +
    `<span class="rail-who">${escapeHtml(row.name)}${row.you ? '<span class="rail-you">You</span>' : ''}</span>` +
    `<span class="rail-score">${row.best.toLocaleString('en-US')}<small> ${escapeHtml(unit)}</small></span></li>`
  );
}

export function boardHtml(board: GameBoard, unit: string): string {
  const rows = board.top.slice(0, 5).map((r) => boardRowHtml(r, unit)).join('');
  const rest = board.top.slice(5);
  const expanded = rest.length
    ? `<details class="rail-board-extra"${rest.some((r) => r.you) ? ' open' : ''}>` +
      `<summary>View all top ${board.top.length}</summary>` +
      `<ol class="rail-board-list" start="6">${rest.map((r) => boardRowHtml(r, unit)).join('')}</ol></details>`
    : '';
  const inTop = board.top.some((r) => r.you);
  const mine = board.mine && !inTop ? boardRowHtml(board.mine, unit, ' rail-mine') : '';
  const list = rows
    ? `<ol class="rail-board-list">${rows}</ol>${expanded}` +
      (mine ? `<ol class="rail-board-list">${mine}</ol>` : '')
    : '<p class="rail-board-note">No scores yet — be the first!</p>';
  const cta = board.signedIn
    ? board.mine ? '' : '<p class="rail-board-note">Finish a run to get on the board.</p>'
    : '<p class="rail-board-note">Save your best. Join the board. ' +
      '<button type="button" class="rail-signin">Sign in</button></p>';
  return list + cta;
}

function mountBoard(rail: HTMLElement, current: string): void {
  const card = rail.querySelector<HTMLElement>('.rail-board');
  const body = card?.querySelector<HTMLElement>('.rail-board-body');
  if (!card || !body) return;
  const unit = RAIL_UNITS[current] ?? '';
  let request = 0;
  let loadedAt = 0;
  const load = async (): Promise<void> => {
    const id = ++request;
    let board: GameBoard | null = null;
    try {
      board = await getLeaderboard(current, 10);
    } catch {
      board = null;
    }
    if (id !== request || !card.isConnected) return;
    card.removeAttribute('aria-busy');
    // Offline / backend unreachable: the rail simply goes without the board.
    if (!board) { card.hidden = true; return; }
    loadedAt = Date.now();
    body.innerHTML = boardHtml(board, unit);
    card.hidden = false;
    const button = body.querySelector<HTMLButtonElement>('.rail-signin');
    button?.addEventListener('click', async () => {
      if (button.disabled) return;
      button.disabled = true;
      let started = false;
      try { started = await signIn(); } catch { /* reported below */ }
      if (!button.isConnected) return;
      button.disabled = false;
      if (!started) button.textContent = 'Sign-in failed. Try again';
    });
  };
  // The board is useful but never part of the game's critical interaction
  // path. Let the first frame and input handlers settle before doing network
  // work (the timeout prevents starvation on a perpetually busy page).
  if (typeof requestIdleCallback === 'function') {
    requestIdleCallback(() => void load(), { timeout: 1200 });
  } else {
    setTimeout(() => void load(), 0);
  }
  let timer: ReturnType<typeof setTimeout> | undefined;
  addEventListener(SCORE_SAVED_EVENT, (e) => {
    if ((e as CustomEvent).detail?.game !== current) return;
    clearTimeout(timer);
    timer = setTimeout(() => void load(), 400);
  });
  // Others keep playing: refresh a stale board when the tab comes back.
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible' && loadedAt && Date.now() - loadedAt > 60_000) void load();
  });
}

/**
 * Mount the side rails for a game page. `controls` lists keyboard shortcuts as
 * `[keys, action]`, with alternative keys separated by " / ". Games that take
 * gestures in the empty gutters (2048 swipes) pass `touchGutters` so touch
 * devices keep those gutters free and get the rail below the game instead.
 */
export function mountRails(current: string, controls: Controls = [], opts: { touchGutters?: boolean } = {}): void {
  if (document.querySelector('.rail')) return;
  const app = document.getElementById('app');
  if (!app) return;
  const about = document.querySelector<HTMLElement>('body > .about');

  const rail = document.createElement('aside');
  rail.className = 'rail';
  rail.setAttribute('aria-label', 'More from Tiny Arcade');
  rail.innerHTML = railHtml(current, controls);
  (about ?? app).after(rail);
  // Game-wide shortcuts must not consume native disclosure/link activation.
  for (const panel of [rail, about]) {
    panel?.addEventListener('keydown', (event) => {
      if (event.key !== 'Escape') event.stopPropagation();
    });
  }
  try { mountBoard(rail, current); } catch { /* the board is optional */ }
  try { localStorage.setItem(RECENT_GAME_KEY, current); } catch { /* optional convenience */ }

  // Warm a destination only after the player expresses intent. This avoids
  // downloading nine games eagerly while making rail navigation feel instant.
  const warmed = new Set<string>();
  const warm = (link: HTMLAnchorElement): void => {
    const href = link.getAttribute('href');
    const connection = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
    if (!href || warmed.has(href) || connection?.saveData) return;
    warmed.add(href);
    const preload = document.createElement('link');
    preload.rel = 'prefetch';
    preload.href = href;
    document.head.appendChild(preload);
  };
  rail.querySelectorAll<HTMLAnchorElement>('.rail-game').forEach((link) => {
    link.addEventListener('pointerenter', () => warm(link), { once: true, passive: true });
    link.addEventListener('focus', () => warm(link), { once: true, passive: true });
    link.addEventListener('touchstart', () => warm(link), { once: true, passive: true });
  });

  // On wide screens "How to play" fills the left gutter as an open panel, unless
  // the player has closed it before. Narrow layouts keep it collapsed below.
  const aboutDetails = about?.querySelector('details') ?? null;
  let aboutClosed = false;
  try { aboutClosed = localStorage.getItem(ABOUT_CLOSED_KEY) === '1'; } catch { /* optional */ }
  let aboutTouched = false;
  aboutDetails?.querySelector('summary')?.addEventListener('click', () => {
    aboutTouched = true;
    if (!document.body.classList.contains('rails-on')) return;
    const closing = aboutDetails.open;
    try {
      if (closing) localStorage.setItem(ABOUT_CLOSED_KEY, '1');
      else localStorage.removeItem(ABOUT_CLOSED_KEY);
    } catch { /* optional */ }
  });

  const touchQuery = typeof matchMedia === 'function' ? matchMedia('(any-pointer: coarse)') : null;
  let wide: boolean | null = null;
  const place = (): void => {
    const width = app.getBoundingClientRect().width;
    const side = (document.documentElement.clientWidth - width) / 2 - GAP;
    const railWidth = Math.min(side - 16, 320);
    const next = railWidth >= RAIL_MIN && !(opts.touchGutters && touchQuery?.matches);
    document.body.style.setProperty('--rail-inset', `${Math.round(width / 2 + GAP)}px`);
    document.body.style.setProperty('--rail-width', `${Math.round(Math.max(0, railWidth))}px`);
    const topbar = app.querySelector('.topbar');
    if (topbar) document.body.style.setProperty('--rail-top', `${Math.max(16, Math.round(topbar.getBoundingClientRect().top + scrollY))}px`);
    if (next === wide) return;
    wide = next;
    document.body.classList.toggle('rails-on', next);
    if (aboutDetails && !aboutTouched && !aboutClosed) aboutDetails.open = next;
  };
  place();
  if (typeof ResizeObserver !== 'undefined') new ResizeObserver(place).observe(app);
  addEventListener('resize', place);
  if (opts.touchGutters) touchQuery?.addEventListener?.('change', place);
}
