// Shared, framework-agnostic cloud helper for the games. It reuses the Supabase
// session that the hub's auth.js already established (supabase-js stores it in
// localStorage under this origin), so games can read the signed-in profile,
// submit scores and look up a player's rank without their own auth UI.
//
// Everything degrades gracefully: offline, signed-out, or if the CDN is blocked,
// each call simply resolves to null / no-ops and never throws.

const SUPABASE_URL = 'https://tmngedsmgcgbkbkmsnsw.supabase.co';
const SUPABASE_KEY = 'sb_publishable_qFZySs9l19_7bISrvmLHIw_vwt-DUdx';
const SUPABASE_SDK = '/assets/vendor/supabase.js';

export interface CloudProfile {
  name: string;
  avatar: string; // emoji or image URL
}
export interface RankInfo {
  rank: number;
  total: number;
  signedOut?: boolean; // sentinel: not ranked because nobody is signed in here
  offline?: boolean; // sentinel: signed in, but the board is unreachable right now
}

/* eslint-disable @typescript-eslint/no-explicit-any */
let client: any = null;
let user: any = null;
let profile: CloudProfile | null = null;
let initPromise: Promise<void> | null = null;
let sessionChanged = false;

// localStorage key per game slug — lets submitScore ship the full store blob
// (for cross-device restore) without each game passing it in.
const LS_KEYS: Record<string, string> = {
  'hue-hunt': 'huehunt.v2',
  where: 'where.v1',
  echo: 'echo.v2',
  chromatic: 'chromatic.v2',
  flash: 'flash.v1',
  flashmath: 'flashmath.v1',
  sprint: 'sprint.v1',
  'digit-span': 'digitspan.v1',
  interval: 'interval.v1',
  word: 'word.v1',
  wordle: 'wordle.v1',
  2048: '2048.v1',
};

function readBlob(game: string): unknown {
  try {
    const k = Object.prototype.hasOwnProperty.call(LS_KEYS, game) ? LS_KEYS[game] : null;
    if (!k) return null;
    const raw = localStorage.getItem(k);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

const n = (v: unknown): number => (typeof v === 'number' && isFinite(v) ? v : 0);
const maxVal = (o: unknown): number =>
  o && typeof o === 'object' ? Math.max(0, ...Object.values(o as Record<string, unknown>).map(n)) : 0;

// How each game's headline best is read from its store, and (single-field games
// only) how to heal a restored blob whose headline dropped below the monotonic
// cloud best. Mirrors the hub's GAMES registry; kept here so a game can restore
// its own progress on load. Map-keyed games (echo/sprint/digit-span) restore the
// blob when the cloud best wins but don't heal a single field.
const HEADLINE: Record<string, { best: (s: any) => number; apply?: (s: any, b: number) => void }> = {
  'hue-hunt': { best: (s) => n(s.bestScore), apply: (s, b) => { s.bestScore = Math.max(n(s.bestScore), b); } },
  // The cloud best is the max of the two difficulties, so heal whichever one is
  // already leading — crediting the other would invent a score never played.
  where: { best: (s) => Math.max(n(s.bestEasy), n(s.bestHard)), apply: (s, b) => { if (n(s.bestEasy) >= n(s.bestHard)) s.bestEasy = Math.max(n(s.bestEasy), b); else s.bestHard = Math.max(n(s.bestHard), b); } },
  echo: { best: (s) => maxVal(s.best) },
  chromatic: { best: (s) => n(s.endlessBest), apply: (s, b) => { s.endlessBest = Math.max(n(s.endlessBest), b); } },
  flash: { best: (s) => n(s.bestWpm), apply: (s, b) => { s.bestWpm = Math.max(n(s.bestWpm), b); } },
  flashmath: { best: (s) => n(s.bestScore), apply: (s, b) => { s.bestScore = Math.max(n(s.bestScore), b); } },
  sprint: { best: (s) => maxVal(s.best) },
  'digit-span': { best: (s) => maxVal(s.best) },
  interval: { best: (s) => n(s.bestScore), apply: (s, b) => { s.bestScore = Math.max(n(s.bestScore), b); } },
  word: { best: (s) => n(s.practiceBest), apply: (s, b) => { s.practiceBest = Math.max(n(s.practiceBest), b); } },
  wordle: { best: (s) => n(s.maxStreak), apply: (s, b) => { s.maxStreak = Math.max(n(s.maxStreak), b); } },
  2048: { best: (s) => n(s.best), apply: (s, b) => { s.best = Math.max(n(s.best), b); } },
};

/** The player's on-device headline best for a game (0 when never played). */
export function localBest(game: string): number {
  const blob = readBlob(game);
  const rule = Object.prototype.hasOwnProperty.call(HEADLINE, game) ? HEADLINE[game] : null;
  return rule && blob && typeof blob === 'object' && !Array.isArray(blob) ? rule.best(blob) : 0;
}

export interface CloudRow {
  best?: number;
  data?: unknown;
}

// A submit that fails (offline, flaky link, or the SDK never loaded) would
// otherwise only reach the cloud on a later signed-in *hub* visit — a player who
// deep-links or installs a single game could stay off the leaderboard forever.
// Failed submits are parked here and retried on the next game load / reconnect.
const PENDING_KEY = 'arcade.pending.v1';

/** Parked submits as `{ [game]: best }`. Exported for tests. */
export function readPending(): Record<string, number> {
  try {
    const parsed = JSON.parse(localStorage.getItem(PENDING_KEY) || 'null');
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return {};
    const out: Record<string, number> = {};
    // Ignore unknown slugs so a corrupt entry can't grow the queue unbounded.
    for (const [game, best] of Object.entries(parsed)) {
      if (Object.prototype.hasOwnProperty.call(LS_KEYS, game)) out[game] = Math.max(0, Math.floor(n(best)));
    }
    return out;
  } catch {
    return {};
  }
}

function writePending(queue: Record<string, number>): void {
  try {
    if (Object.keys(queue).length) localStorage.setItem(PENDING_KEY, JSON.stringify(queue));
    else localStorage.removeItem(PENDING_KEY);
  } catch {
    /* ignore */
  }
}

/** Park a best for retry, keeping the highest per game. Exported for tests. */
export function queuePending(game: string, best: number): void {
  if (sessionChanged || !Object.prototype.hasOwnProperty.call(LS_KEYS, game) || !Number.isFinite(best)) return;
  const queue = readPending();
  queue[game] = Math.max(n(queue[game]), Math.max(0, Math.floor(best) || 0));
  writePending(queue);
}

/**
 * Acknowledge a parked submit once it lands. Keep it when a higher best was
 * queued while this request was in flight — that newer score has not landed.
 * Omitting `acknowledgedBest` intentionally clears the entry (test/admin use).
 */
export function unqueuePending(game: string, acknowledgedBest = Infinity, acknowledgedData?: unknown): void {
  if (sessionChanged) return;
  const queue = readPending();
  if (!(game in queue)) return;
  if (queue[game] > acknowledgedBest) return;
  if (acknowledgedData !== undefined && JSON.stringify(readBlob(game)) !== JSON.stringify(acknowledgedData)) return;
  delete queue[game];
  writePending(queue);
}

/**
 * Pure reconcile step (exported for tests): decide whether the cloud copy of a
 * game should replace the local one. Returns the blob to write to localStorage
 * when the cloud wins — its best is strictly greater, or this device has no
 * usable local data (missing OR corrupt JSON) — with the headline healed up to
 * the cloud best. Returns null to keep local. Never throws.
 */
export function reconcileRestore(slug: string, localRaw: string | null, row: CloudRow | null): unknown | null {
  const meta = Object.prototype.hasOwnProperty.call(HEADLINE, slug) ? HEADLINE[slug] : null;
  if (!meta || !row || !isStore(row.data)) return null;
  let local: unknown = null;
  if (localRaw) {
    try {
      const parsed: unknown = JSON.parse(localRaw);
      local = isStore(parsed) ? parsed : null;
    } catch {
      local = null; // corrupt local — treat as empty so the cloud copy wins
    }
  }
  const localBest = local ? meta.best(local) : 0;
  if (!local || n(row.best) > localBest) {
    const blob = row.data;
    if (meta.apply) meta.apply(blob, n(row.best));
    return blob;
  }
  return null;
}

/**
 * Fetch the signed-in player's saved blob for one game and write it to
 * localStorage when the cloud is better (or this device has no local data yet),
 * healing a stale headline up to the cloud best. Resolves `true` when local was
 * updated so the caller can reload its store and repaint. No-op when signed out.
 */
export async function restoreGame(slug: string): Promise<boolean> {
  if (!Object.prototype.hasOwnProperty.call(LS_KEYS, slug)) return false;
  // Most visitors are guests. Avoid downloading and initializing the 27 kB
  // compressed SDK when there is no persisted account to restore from.
  let hasOwner = false;
  try {
    hasOwner = localStorage.getItem('arcade.sync.owner') !== null ||
      localStorage.getItem('arcade.sync.migration') !== null;
  } catch { /* initialization will handle blocked storage */ }
  if (!hasStoredSession() && !hasOwner) return false;
  const key = LS_KEYS[slug];
  try {
    const localRaw = localStorage.getItem(key);
    await init();
    if (!client || !ownsLocalStores()) return false;
    return await withGameLock(slug, async () => {
      if (!ownsLocalStores()) return false;
      const { data, error } = await client.rpc('restore_my_score', { p_game: slug });
      if (!ownsLocalStores() || error || localStorage.getItem(key) !== localRaw) return false;
      const row: CloudRow | null = (data || []).find((entry: any) => entry.game === slug) || null;
      const blob = reconcileRestore(slug, localRaw, row);
      if (blob == null) return false;
      localStorage.setItem(key, JSON.stringify(blob));
      return true;
    });
  } catch {
    return false;
  } finally {
    void flushPending();
  }
}

import { codedAvatarSvg } from './avatars';
import { rankBadgeHtml } from './rank';
import { isRecord as isStore } from './stored';

function googleName(u: any): string {
  const m = u?.user_metadata || {};
  return m.full_name || m.name || (u?.email ? String(u.email).split('@')[0] : 'Player');
}

// Preload the signed-in player's coded (a:<id>) avatar as an image so the share
// card can draw it synchronously. Self-contained SVG data URL — no canvas taint.
let avatarImg: HTMLImageElement | null = null;
function preloadAvatar(av: string | undefined): void {
  avatarImg = null;
  const svg = codedAvatarSvg(av);
  if (!svg || typeof Image === 'undefined') return;
  const img = new Image();
  img.decoding = 'async';
  img.onload = () => { if (!sessionChanged && profile?.avatar === av) avatarImg = img; };
  img.src = 'data:image/svg+xml;utf8,' + encodeURIComponent(svg);
}

/** The loaded coded-avatar image, or null (emoji/URL/not-ready). */
export function cloudAvatarImage(): HTMLImageElement | null {
  return avatarImg && avatarImg.complete && avatarImg.naturalWidth > 0 ? avatarImg : null;
}

async function init(): Promise<void> {
  if (initPromise) return initPromise;
  initPromise = (async () => {
    let subscription: { unsubscribe(): void } | undefined;
    try {
      // Self-hosted SDK shared with the hub (assets/vendor/supabase.js), loaded
      // at runtime so it's cached once across every game instead of bundled 12×.
      const mod: any = await import(/* @vite-ignore */ SUPABASE_SDK);
      client = mod.createClient(SUPABASE_URL, SUPABASE_KEY);
      const sessionClient = client;
      let sessionKnown = false;
      const acceptSession = (session: any): void => {
        if (sessionChanged || client !== sessionClient) return;
        const nextUser = session?.user ?? null;
        let owner: string | null = null;
        let migrating = false;
        try {
          owner = localStorage.getItem('arcade.sync.owner');
          migrating = localStorage.getItem('arcade.sync.migration') !== null;
        } catch { /* ignore */ }
        const differentOwner = nextUser && owner && owner !== nextUser.id;
        if ((sessionKnown && user?.id !== nextUser?.id) || differentOwner || (nextUser && migrating)) {
          const differentAccount = migrating || differentOwner || (user && nextUser && user.id !== nextUser.id);
          sessionChanged = true;
          user = null;
          profile = null;
          avatarImg = null;
          if (differentAccount) location.replace('/');
          else location.reload();
          return;
        }
        user = nextUser;
        sessionKnown = true;
        if (user && !owner) {
          try { localStorage.setItem('arcade.sync.owner', user.id); } catch { /* ignore */ }
        }
      };
      subscription = client.auth.onAuthStateChange((_event: string, session: any) => {
        acceptSession(session);
      })?.data?.subscription;
      const { data, error } = await client.auth.getSession();
      if (error) throw error;
      acceptSession(data?.session);
      if (user) {
        const { data: p } = await client
          .from('arcade_profiles')
          .select('display_name,avatar')
          .eq('user_id', user.id)
          .maybeSingle();
        if (sessionChanged) return;
        profile = {
          name: p?.display_name || googleName(user),
          avatar: p?.avatar || user.user_metadata?.avatar_url || 'a:panda',
        };
        preloadAvatar(profile.avatar);
      }
    } catch {
      subscription?.unsubscribe();
      client = null;
      user = null;
      profile = null;
      initPromise = null;
    }
  })();
  return initPromise;
}

/** True once the session/profile lookup has finished (or failed). */
export async function cloudReady(): Promise<void> {
  await init();
}

export function isSignedIn(): boolean {
  return !!user;
}

/** Start Google sign-in from within a game, returning to this page afterwards. */
export async function signIn(): Promise<boolean> {
  await init();
  if (!client || sessionChanged) return false;
  try {
    const { error } = await client.auth.signInWithOAuth({ provider: 'google', options: { redirectTo: location.origin + location.pathname } });
    return !error && !sessionChanged;
  } catch {
    return false;
  }
}

/** The signed-in player's display name + avatar, or null when signed out. */
export function cloudProfile(): CloudProfile | null {
  return profile;
}

/**
 * Persist a personal best to the cloud. Prefers the validated `submit_score`
 * RPC (server-side clamping) and falls back to a direct upsert if the RPC
 * isn't deployed yet. No-op when signed out.
 *
 * Pass `{ backup: true }` to sync the game's blob even when `best` is 0 — used
 * to back up progress that isn't captured by the headline best (e.g. a Word
 * daily streak). The server keeps the max best, so this never lowers a score.
 */
export async function submitScore(game: string, best: number, opts?: { backup?: boolean }): Promise<void> {
  if (sessionChanged || !Object.prototype.hasOwnProperty.call(LS_KEYS, game) || !Number.isFinite(best)) return;
  if (!(best > 0) && !opts?.backup) return;
  const safeBest = Math.max(0, Math.floor(best) || 0);
  if (hasStoredSession()) queuePending(game, safeBest);
  await init();
  if (!client || !user) {
    // Signed in on this device but the SDK/session is unreachable (offline):
    // park the score rather than dropping it. Guests aren't on the board at all.
    if (hasStoredSession()) queuePending(game, safeBest);
    return;
  }
  queuePending(game, safeBest);
  await push(game, safeBest);
}

const gameOperations = new Map<string, Promise<boolean>>();

async function withGameLock(game: string, operation: () => Promise<boolean>): Promise<boolean> {
  const previous = gameOperations.get(game) ?? Promise.resolve(false);
  const current = previous.catch(() => false).then(operation);
  gameOperations.set(game, current);
  try {
    return await current;
  } finally {
    if (gameOperations.get(game) === current) gameOperations.delete(game);
  }
}

/** Fired on `window` after a score reaches the cloud, so boards can refresh. */
export const SCORE_SAVED_EVENT = 'arcade:score-saved';

async function push(game: string, best: number): Promise<boolean> {
  return withGameLock(game, async () => {
    const data = readBlob(game);
    const saved = await pushNow(game, best, data);
    if (saved) {
      unqueuePending(game, best, data);
      try { dispatchEvent(new CustomEvent(SCORE_SAVED_EVENT, { detail: { game, best } })); } catch { /* ignore */ }
    }
    return saved;
  });
}

/** One write attempt. Resolves `true` only when the score actually landed. */
async function pushNow(game: string, best: number, data: unknown): Promise<boolean> {
  if (!ownsLocalStores()) return false;
  try {
    const rpc = await client.rpc('submit_score', { p_game: game, p_best: best, p_data: data });
    if (!rpc?.error) return ownsLocalStores();
  } catch {
    /* fall through to the direct upsert */
  }
  if (!ownsLocalStores()) return false;
  try {
    const res = await client.from('arcade_scores').upsert(
      {
        user_id: user.id,
        game,
        best,
        data,
        display_name: profile?.name ?? googleName(user),
        avatar_url: profile?.avatar ?? null,
      },
      { onConflict: 'user_id,game' }
    );
    return ownsLocalStores() && !res?.error;
  } catch {
    return false;
  }
}

// supabase-js persists the session under `sb-<ref>-auth-token`. Reading it
// directly tells us "signed in on this device" even when the SDK itself failed
// to load, which is exactly the offline case we want to queue for.
function hasStoredSession(): boolean {
  if (sessionChanged) return false;
  if (user) return true;
  try {
    const ref = SUPABASE_URL.replace('https://', '').split('.')[0];
    return localStorage.getItem(`sb-${ref}-auth-token`) != null;
  } catch {
    return false;
  }
}

function ownsLocalStores(): boolean {
  if (sessionChanged || !user) return false;
  try {
    return localStorage.getItem('arcade.sync.migration') === null &&
      localStorage.getItem('arcade.sync.owner') === user.id;
  } catch {
    return false;
  }
}

let flushing = false;

/** Retry every parked submit. Safe to call often; runs one flush at a time. */
export async function flushPending(): Promise<void> {
  if (flushing) return;
  const queue = readPending();
  const games = Object.keys(queue);
  if (!games.length) return;
  flushing = true;
  try {
    await init();
    if (!client || !user) return;
    for (const game of games) {
      if (sessionChanged) return;
      const best = queue[game];
      await push(game, best);
    }
  } catch {
    /* ignore */
  } finally {
    flushing = false;
  }
}

try {
  addEventListener('online', () => void flushPending());
} catch {
  /* ignore */
}

/**
 * Look up the player's standing and drop the badge above a game-over modal's
 * button row. Every game shows its rank the same way, so the lookup, the empty
 * cases and the insertion point all live here.
 */
const rankRequests = new WeakMap<Element, number>();
export function mountRank(modal: Element, game: string, score: number): void {
  const request = (rankRequests.get(modal) || 0) + 1;
  rankRequests.set(modal, request);
  modal.querySelectorAll('.cloud-rank').forEach((badge) => badge.remove());
  void getRank(game, score).then((info) => {
    if (rankRequests.get(modal) !== request) return;
    const badge = rankBadgeHtml(info);
    if (badge) modal.querySelector('.row, .row-btns')?.insertAdjacentHTML('beforebegin', badge);
    const button = modal.querySelector<HTMLButtonElement>('.cloud-signin');
    if (!button) return;
    const label = button.innerHTML;
    button.addEventListener('click', async () => {
      if (button.disabled) return;
      button.disabled = true;
      button.innerHTML = label;
      const started = await signIn();
      if (!button.isConnected) return;
      button.disabled = false;
      if (!started) button.textContent = 'Sign-in failed. Try again';
    });
  });
}

export interface BoardRow {
  name: string;
  avatar: string | null;
  best: number;
  rank: number;
  you: boolean;
}
export interface GameBoard {
  top: BoardRow[];
  /** The signed-in player's own standing, or null when unranked / signed out. */
  mine: BoardRow | null;
  signedIn: boolean;
}

/**
 * `game`'s top `limit` players plus the signed-in player's own row, via the
 * same single-round-trip RPC the hub uses. Null when the backend is unreachable.
 * Every field is user-controlled server data, so it's type-checked here and
 * must still be escaped by the renderer.
 */
export async function getLeaderboard(game: string, limit = 10): Promise<GameBoard | null> {
  if (!Object.prototype.hasOwnProperty.call(LS_KEYS, game)) return null;
  const signedInHere = hasStoredSession();
  if (signedInHere) {
    await init();
    if (!client || sessionChanged) return null;
  }
  try {
    const args = {
      p_games: [game],
      p_limit: Math.max(1, Math.min(50, Math.floor(limit) || 10)),
    };
    // Leaderboards are public. Guests use the tiny REST call directly instead
    // of paying the cost of the full auth SDK; signed-in players still use the
    // client so their own rank and authenticated identity are included.
    let data: any;
    let error: any;
    if (signedInHere) {
      ({ data, error } = await client.rpc('arcade_leaderboard', args));
    } else {
      const response = await fetch(`${SUPABASE_URL}/rest/v1/rpc/arcade_leaderboard`, {
        method: 'POST',
        headers: {
          apikey: SUPABASE_KEY,
          Authorization: `Bearer ${SUPABASE_KEY}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(args),
      });
      if (!response.ok) return null;
      data = await response.json();
    }
    if (error || sessionChanged) return null;
    const info = data && typeof data === 'object' && !Array.isArray(data) &&
      Object.prototype.hasOwnProperty.call(data, game) ? data[game] : null;
    const uid = user?.id ?? null;
    const str = (v: unknown, max: number): string => (typeof v === 'string' ? v.slice(0, max) : '');
    const top: BoardRow[] = (Array.isArray(info?.top) ? info.top : [])
      .filter((r: unknown) => r && typeof r === 'object')
      .map((r: any, i: number) => ({
        name: str(r.display_name, 40) || 'Player',
        avatar: str(r.avatar_url, 512) || null,
        best: Math.max(0, Math.floor(n(r.best))),
        rank: Math.max(1, Math.floor(n(r.rank)) || i + 1),
        you: !!uid && r.user_id === uid,
      }));
    const myBest = n(info?.my_best);
    const myRank = Math.floor(n(info?.my_rank));
    const mine: BoardRow | null = uid && myBest > 0 && myRank > 0
      ? { name: profile?.name || googleName(user), avatar: profile?.avatar ?? null, best: Math.floor(myBest), rank: myRank, you: true }
      : null;
    return { top, mine, signedIn: !!uid };
  } catch {
    return null;
  }
}

/** Where `score` would place on `game`'s all-time board, plus the field size. */
export async function getRank(game: string, score: number): Promise<RankInfo | null> {
  if (!Object.prototype.hasOwnProperty.call(LS_KEYS, game) || !Number.isFinite(score)) return null;
  await init();
  if (sessionChanged) return null;
  if (!(score > 0)) return null;
  // Unreachable backend: submitScore has parked the score, so say so rather than
  // showing nothing. Guests aren't on the board either way.
  const parked: RankInfo | null = hasStoredSession() ? { rank: 0, total: 0, offline: true } : null;
  if (!client) return parked;
  // Signed-out players aren't on the board — surface a sign-in nudge instead.
  if (!user) return { rank: 0, total: 0, signedOut: true };
  try {
    const [ahead, total] = await Promise.all([
      client.from('arcade_scores').select('user_id', { count: 'exact', head: true }).eq('game', game).gt('best', score),
      // Field size counts only real scorers (best>0), matching the leaderboard —
      // 0-best rows exist only as cross-device backups and shouldn't inflate rank.
      client.from('arcade_scores').select('user_id', { count: 'exact', head: true }).eq('game', game).gt('best', 0),
    ]);
    if (sessionChanged) return null;
    if (ahead.error || total.error) return parked;
    const rank = (ahead.count || 0) + 1;
    // The player's own row may not be counted yet (submit in flight), so make
    // sure the field always includes them — rank can never exceed total.
    return { rank, total: Math.max(total.count || 0, rank) };
  } catch {
    return parked;
  }
}
