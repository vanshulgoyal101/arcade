import { track } from '../../shared/telemetry';
import { copyToClipboard } from '../../shared/clipboard';
import './styles.css';
import { api, live, warm, ApiError, type Live, type Player, type Role, type View } from './api';
import { AVATAR_COUNT, AVATAR_ORDER, avatarArt, avatarName, avatarTagline } from './avatars';
import { ICON, ROLE_ICON } from './icons';
import { ROLE_INFO, eventLine, last, phaseScript, phaseClips, speak, voiceEnabled, setVoiceEnabled, canSpeak, unlockVoice, preloadVoice, stopVoice } from './narrator';

const STORE_KEY = 'mafia.v1';
const MIN_PLAYERS = 4;
const MAX_PLAYERS = 12;


interface Store { name: string; rooms: Record<string, string>; avatar?: number | null }

const validAvatar = (value: unknown): number | null =>
  typeof value === 'number' && Number.isInteger(value) && value >= 1 && value <= AVATAR_COUNT ? value : null;

function loadStore(): Store {
  try {
    const raw = JSON.parse(localStorage.getItem(STORE_KEY) || '{}');
    const rooms: Record<string, string> = {};
    for (const [code, token] of Object.entries(raw.rooms ?? {})) {
      if (/^[A-Z]{5}$/.test(code) && typeof token === 'string' && /^[0-9a-f-]{36}$/i.test(token)) rooms[code] = token;
    }
    return { name: typeof raw.name === 'string' ? raw.name.slice(0, 16) : '', rooms, avatar: validAvatar(raw.avatar) };
  } catch {
    return { name: '', rooms: {}, avatar: null };
  }
}

const store = loadStore();
const saveStore = () => { try { localStorage.setItem(STORE_KEY, JSON.stringify(store)); } catch { /* ignore */ } };

const esc = (value: unknown) => String(value ?? '').replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
// The game lives at mafia.vanshul.com; invites always use that short public URL in production.
const ON_MAFIA_HOST = location.hostname === 'mafia.vanshul.com';
const PRODUCTION = ON_MAFIA_HOST || location.hostname === 'games.vanshul.com';
const ARCADE_URL = ON_MAFIA_HOST ? 'https://games.vanshul.com/' : '/';
// Keep legacy seats on their original origin instead of triggering the Worker's canonical redirect.
const MAFIA_HOME = `${location.pathname}${location.hostname === 'games.vanshul.com' ? '?room=' : ''}`;
const codeFromUrl = () => (new URLSearchParams(location.search).get('room') ?? '').toUpperCase().replace(/[^A-Z]/g, '').slice(0, 5);

// ---------- shell ----------
const app = document.querySelector<HTMLDivElement>('#app')!;
app.innerHTML = `
  <div class="shell">
    <header class="topbar">
      <a class="back" id="back" href="${ARCADE_URL}">← Arcade</a>
      <h1 class="title">${ICON.mask(22)} Mafia</h1>
      <div class="top-actions"><button type="button" class="icon-btn" id="voice"></button></div>
    </header>
    <div class="connection" id="connection" role="status" aria-live="polite" hidden>
      <span class="connection-dot" aria-hidden="true"></span>
      Connection lost — retrying…
    </div>
    <div id="screen" class="screen"></div>
  </div>
  <div class="reveal" id="reveal" hidden></div>
  <div class="toast" id="toast" role="status" aria-live="polite"></div>
`;
const screen = app.querySelector<HTMLDivElement>('#screen')!;
const toastEl = app.querySelector<HTMLDivElement>('#toast')!;
const voiceBtn = app.querySelector<HTMLButtonElement>('#voice')!;
const revealEl = app.querySelector<HTMLDivElement>('#reveal')!;
const connectionEl = app.querySelector<HTMLDivElement>('#connection')!;
const backLink = app.querySelector<HTMLAnchorElement>('#back')!;

let toastTimer = 0;
function toast(message: string): void {
  toastEl.textContent = message;
  toastEl.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => toastEl.classList.remove('show'), 2800);
}

// ---------- state ----------
let view: View | null = null;
let token: string | null = null;
let roomVisit = 0;
let channel: Live | null = null;
let channelKey: string | null = null;
let clockOffset = 0;
let clockSynced = false;
let lastKey = '';
let shownRole = false;
let pollTimer = 0;
let expiredFor: number | null = null;
let pendingHost: number | null = null;
let pendingLeave = false;
let avatarMenu = false;
let avatarMenuFresh = false;
let avatarSyncedFor = '';
let homeCode = codeFromUrl();
let homeTab: 'host' | 'join' = homeCode ? 'join' : 'host';
let rejoiningRoom = false;
let connectionLost = !navigator.onLine;

function renderConnection(): void {
  connectionEl.hidden = !connectionLost;
}

function renderBack(): void {
  backLink.href = token ? MAFIA_HOME : ARCADE_URL;
  backLink.textContent = token ? '← Mafia' : '← Arcade';
  backLink.setAttribute('aria-label', token ? 'Back to Mafia home' : 'Back to Arcade');
}

backLink.addEventListener('click', (event) => {
  if (!token) return;
  event.preventDefault();
  goHome('Your seat is saved. Rejoin from Recent rooms.');
});

function setConnectionLost(lost: boolean): void {
  if (connectionLost === lost) return;
  if (token) track('connection', lost ? 'lost' : 'restored');
  connectionLost = lost;
  renderConnection();
}

renderConnection();
addEventListener('offline', () => setConnectionLost(true));
addEventListener('online', () => {
  if (token) void refresh();
  else setConnectionLost(false);
});

function renderVoice(): void {
  const on = voiceEnabled(view?.moderated);
  voiceBtn.innerHTML = on ? ICON.speaker() : ICON.muted();
  voiceBtn.setAttribute('aria-pressed', String(on));
  voiceBtn.title = on ? 'Narrator voice on' : 'Narrator voice off';
  voiceBtn.setAttribute('aria-label', voiceBtn.title);
  voiceBtn.hidden = !canSpeak();
}
document.addEventListener('pointerdown', unlockVoice, { capture: true });
document.addEventListener('keydown', unlockVoice, { capture: true });
let voiceLoaded = false;
voiceBtn.addEventListener('click', () => {
  const on = !voiceEnabled(view?.moderated);
  setVoiceEnabled(on);
  track('setting', 'voice', Number(on));
  renderVoice();
  toast(on ? 'Narrator voice on' : 'Narrator voice off');
  if (on && view && view.phase !== 'lobby') { unlockVoice(); speak(phaseClips(view), view.moderated); }
});

// ---------- helpers ----------
const hue = (seat: number) => (seat * 67 + 12) % 360;
const initial = (name: string) => esc([...name][0]?.toUpperCase() ?? '?');
const avatar = (p: Pick<Player, 'seat' | 'name' | 'avatar'>, size = '') => {
  const pick = validAvatar(p.avatar);
  return pick
    ? `<span class="av custom${size}" aria-hidden="true">${avatarArt(pick)}</span>`
    : `<span class="av${size}" style="--h:${hue(p.seat)}" aria-hidden="true">${initial(p.name)}</span>`;
};
/** Your own lobby avatar doubles as an unlabelled button that opens the avatar picker. */
function myAvatar(v: View, p: Player): string {
  if (!('avatar' in v.me)) return avatar(p);
  const current = validAvatar(p.avatar) ?? 0;
  const options = [0, ...AVATAR_ORDER];
  const captionName = current ? avatarName(current) : 'Your initial';
  const captionTagline = current ? avatarTagline(current) : 'Keep it classic';
  return `<span class="av-wrap">
    <button type="button" class="av-btn" data-action="avatar-menu" aria-haspopup="true" aria-expanded="${avatarMenu}" aria-label="Change avatar" title="Change avatar">${avatar(p)}</button>
    ${avatarMenu ? `<span class="av-menu${avatarMenuFresh ? ' fresh' : ''}" role="group" aria-label="Choose an avatar">
      ${options.map((n) => `<button type="button" class="av-opt" data-action="avatar" data-value="${n}" data-name="${n ? avatarName(n) : 'Your initial'}" data-tagline="${n ? avatarTagline(n) : 'Keep it classic'}" aria-pressed="${current === n}" aria-label="${n ? avatarName(n) : 'Your initial'}">${n ? avatarArt(n) : `<span class="av-letter" style="--h:${hue(p.seat)}">${initial(p.name)}</span>`}</button>`).join('')}
      <span class="av-caption" aria-hidden="true"><strong>${captionName}</strong><small>${captionTagline}</small></span>
    </span>` : ''}
  </span>`;
}
const canTransfer = (v: View) => v.me.host && (!v.moderated || v.phase === 'lobby' || v.phase === 'over');
/** Host-only row controls: hand over the room (with an inline confirm) and, in the lobby, remove a player. */
function hostControls(v: View, p: Player): string {
  if (!v.me.host) return '';
  if (p.seat === v.me.seat) {
    // Same-width blank slots keep every row's online dot in one column.
    const slots = (canTransfer(v) ? 1 : 0) + (v.phase === 'lobby' ? 1 : 0);
    return '<span class="kick-slot" aria-hidden="true"></span>'.repeat(slots);
  }
  const title = v.moderated ? 'moderator' : 'host';
  if (pendingHost === p.seat) {
    return `<span class="confirm-host" role="group" aria-label="Make ${esc(p.name)} the ${title}?">
      <button type="button" class="btn tiny primary" data-action="transfer" data-seat="${p.seat}">Make ${title}</button>
      <button type="button" class="kick" data-action="cancel-transfer" data-seat="${p.seat}" aria-label="Cancel">${ICON.close()}</button></span>`;
  }
  const offer = canTransfer(v)
    ? `<button type="button" class="kick crown-btn" data-action="offer-host" data-seat="${p.seat}" aria-label="Make ${esc(p.name)} the ${title}" title="Make ${title}">${ICON.crown(16)}</button>`
    : '';
  const kick = v.phase === 'lobby'
    ? `<button type="button" class="kick" data-action="kick" data-seat="${p.seat}" aria-label="Remove ${esc(p.name)}" title="Remove">${ICON.close()}</button>`
    : '';
  return offer + kick;
}
const playerName = (seat: number | null) => view?.players.find((p) => p.seat === seat)?.name ?? 'Someone';
const timeFraction = (v: View, left: number) => {
  const total = (v.settings[v.phase as 'day' | 'night' | 'vote'] ?? 60) * 1000;
  return Math.max(0, Math.min(1, left / total)).toFixed(4);
};
const isUrgent = (left: number) => left > 0 && left <= 10000;
const remaining = () => (view?.deadline ? Math.max(0, view.deadline - (Date.now() + clockOffset)) : 0);
const fmtTime = (ms: number) => {
  const s = Math.ceil(ms / 1000);
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
};
const roleName = (role: Role | string | null) => (role && role in ROLE_INFO ? ROLE_INFO[role as Role].name : 'Unknown');
const roleTag = (role: Role | string | null) =>
  role ? `<span class="role-tag r-${esc(role)}">${ROLE_ICON[role as Role]?.(13) ?? ''}${esc(roleName(role))}</span>` : '';

/** The other Mafia, as only a Mafia player's view carries their roles. */
const partnersOf = (v: View) => (v.me.role === 'mafia' ? v.players.filter((p) => p.role === 'mafia' && p.seat !== v.me.seat) : []);
const partnerLine = (v: View, cls: string) => {
  if (v.me.role !== 'mafia') return '';
  const partners = partnersOf(v);
  if (!partners.length) return `<p class="${cls}">You are the only Mafia. Work alone.</p>`;
  const names = partners.map((p) => `<strong>${esc(p.name)}</strong>${p.alive ? '' : ' <em>(out)</em>'}`).join(', ');
  return `<p class="${cls}">Your partner${partners.length > 1 ? 's' : ''}: ${names}</p>`;
};

/** One Mafia per three players, so the town still leads after the first kill. Mirrors mafia_host 'start'. */
export const mafiaCap = (count: number) => Math.max(1, Math.min(4, Math.floor(count / 3)));
/** Players needed before the host can pick n Mafia. */
export const playersFor = (n: number) => Math.max(MIN_PLAYERS, n * 3);
export const autoMafia = (count: number) => (count >= 10 ? 3 : count >= 7 ? 2 : 1);
export const mafiaCount = (count: number, pick = 0) => Math.min(pick || autoMafia(count), mafiaCap(count));

export function roleMix(count: number, pick = 0): string {
  if (count < MIN_PLAYERS) return '';
  const mafia = mafiaCount(count, pick);
  const villagers = count - mafia - 2;
  return `${mafia} Mafia · 1 Doctor · 1 Detective · ${villagers} Villager${villagers === 1 ? '' : 's'}`;
}

function inviteUrl(code: string): string {
  return `${PRODUCTION ? 'https://mafia.vanshul.com/' : `${location.origin}${location.pathname}`}?room=${code}`;
}

function setUrl(code: string | null): void {
  const url = code ? `${location.pathname}?room=${code}` : MAFIA_HOME;
  try { history.replaceState(null, '', url); } catch { /* ignore */ }
}

// Requests run one at a time; a click made while another is in flight waits its turn instead of being dropped.
let queue: Promise<unknown> = Promise.resolve();
function run<T>(task: () => Promise<T>, button?: HTMLButtonElement | null, done?: (value: T) => void): Promise<T | undefined> {
  if (button?.classList.contains('loading')) return Promise.resolve(undefined);
  button?.classList.add('loading');
  if (button) {
    button.disabled = true;
    button.setAttribute('aria-busy', 'true');
  }
  const visit = roomVisit;
  const next = queue.then(() => runNow(task, visit, button, done));
  queue = next.catch(() => undefined);
  return next;
}

async function runNow<T>(task: () => Promise<T>, visit: number, button?: HTMLButtonElement | null, done?: (value: T) => void): Promise<T | undefined> {
  if (visit !== roomVisit) return undefined;
  button?.classList.add('loading');
  if (button) button.disabled = true;
  try {
    const result = await task();
    if (visit !== roomVisit) return undefined;
    done?.(result);
    return result;
  } catch (error) {
    if (visit !== roomVisit) return undefined;
    const raw = error instanceof ApiError ? error.code : 'other';
    const code = raw === 'room_not_found' ? 'room_missing' : ['slow_down', 'busy'].includes(raw) ? 'rate_limit' : raw;
    track('error', ['network', 'room_missing', 'room_full', 'rate_limit', 'phase_closed'].includes(code) ? code : 'other');
    if (error instanceof ApiError && error.code === 'not_in_room') leaveLocal('You are no longer in that room.');
    else {
      if (error instanceof ApiError && error.code === 'phase_closed') void refresh();
      toast(error instanceof Error ? error.message : 'Something went wrong.');
    }
    return undefined;
  } finally {
    button?.classList.remove('loading');
    button?.removeAttribute('aria-busy');
    if (button?.isConnected) button.disabled = false;
    if (visit === roomVisit) render();
  }
}

// ---------- sync ----------
function schedulePoll(): void {
  clearTimeout(pollTimer);
  if (!token) return;
  const hidden = document.visibilityState === 'hidden';
  const delay = hidden ? 15000 : channel?.connected ? 7000 : 2500;
  pollTimer = window.setTimeout(() => { void refresh(); }, delay);
}

let inflight: Promise<void> | null = null;
function refresh(): Promise<void> {
  if (!token) return Promise.resolve();
  if (inflight) return inflight;
  const current = token;
  const visit = roomVisit;
  inflight = api.state(current)
    .then((next) => {
      if (visit === roomVisit && token === current) {
        setConnectionLost(false);
        apply(next);
      }
    })
    .catch((error) => {
      if (visit !== roomVisit || token !== current) return;
      if (error instanceof ApiError && error.code === 'not_in_room') {
        leaveLocal(view?.phase === 'lobby' ? 'You were removed from the room.' : 'That room has closed.');
      } else {
        setConnectionLost(true);
      }
    })
    .finally(() => {
      if (visit === roomVisit) { inflight = null; schedulePoll(); }
    });
  return inflight;
}

function apply(next: View, broadcast = false): void {
  const previous = view;
  // Server time minus local time, as seen on arrival. Each sample is low by that
  // response's latency, so keep the best one; a sample far off either way means
  // the device clock moved, so start over from it.
  const sample = next.now - Date.now();
  clockOffset = !clockSynced || sample > clockOffset + 5000 || sample < clockOffset - 1000 ? sample : Math.max(clockOffset, sample);
  clockSynced = true;
  if (previous && next.version < previous.version && next.code === previous.code) return;
  view = next;
  if (!previous || previous.code !== next.code || previous.phase !== next.phase || previous.round !== next.round) {
    track('phase', next.phase, Math.min(100, next.round));
  }
  if (previous?.code === next.code && previous.phase === 'lobby' && next.phase === 'night') {
    track('game_start');
    track('avatar_use', 'cast-v2', validAvatar(next.me.avatar) ?? 0);
  }
  if (previous?.code === next.code && previous.phase !== 'over' && next.phase === 'over') track('game_complete');
  if (channelKey !== next.channel) {
    channel?.close();
    channel = null;
    channelKey = next.channel;
    const visit = roomVisit;
    void live(next.channel, () => { if (visit === roomVisit) void refresh(); }).then((c) => {
      if (visit === roomVisit && view?.channel === next.channel && token) channel = c;
      else c.close();
    });
  }
  if (broadcast) channel?.ping();
  if (previous && previous.code === next.code && !previous.me.host && next.me.host) {
    toast(next.moderated ? 'You are now the moderator.' : 'You are now the host.');
  }
  if (avatarMenu && (next.phase !== 'lobby' || previous?.code !== next.code)) avatarMenu = false;
  if (previous?.phase !== next.phase) pendingLeave = false;
  syncAvatar(next);
  if (pendingHost !== null && (previous?.code !== next.code || !canTransfer(next) || !next.players.some((p) => p.seat === pendingHost))) pendingHost = null;
  const changedPhase = previous && (previous.phase !== next.phase || previous.round !== next.round);
  if (changedPhase) {
    if (previous.phase === 'lobby' && next.phase === 'night') showRole();
    if (next.phase !== 'lobby') speak(phaseClips(next), next.moderated);
    if (navigator.vibrate && next.phase !== 'lobby') navigator.vibrate(60);
  } else if (!previous && next.phase === 'night' && next.round === 1 && next.log.length <= 1) {
    showRole();
  }
  if (next.deadline !== previous?.deadline) expiredFor = null;
  if (!voiceLoaded && voiceEnabled(next.moderated)) { voiceLoaded = true; preloadVoice(); }
  renderVoice();
  render();
}

/** Carry a previously picked avatar into each room you join (once per room visit). */
function syncAvatar(v: View): void {
  if (!token || !('avatar' in v.me) || avatarSyncedFor === v.code) return;
  avatarSyncedFor = v.code;
  const wanted = validAvatar(store.avatar);
  if (!wanted || validAvatar(v.me.avatar) === wanted) return;
  const t = token;
  const visit = roomVisit;
  void api.avatar(t, wanted).then((next) => {
    if (visit === roomVisit && token === t) apply(next, true);
  }).catch((error: unknown) => {
    if (visit === roomVisit && token === t) toast(error instanceof Error ? error.message : 'Could not restore your avatar.');
  });
}

function pickAvatar(value: number | null): void {
  if (!view || !token) return;
  store.avatar = value;
  saveStore();
  avatarMenu = false;
  render();
  screen.querySelector<HTMLElement>('[data-action="avatar-menu"]')?.focus({ preventScroll: true });
  if (validAvatar(view.me.avatar) === value) return;
  const t = token;
  void run(() => api.avatar(t, value), undefined, (next) => {
    apply(next, true);
    track('avatar_select', 'cast-v2', value ?? 0);
  });
}

function closeAvatarMenu(refocus: boolean): void {
  if (!avatarMenu) return;
  avatarMenu = false;
  render();
  if (refocus) screen.querySelector<HTMLElement>('[data-action="avatar-menu"]')?.focus({ preventScroll: true });
}

function rememberRoom(code: string, newToken: string): void {
  delete store.rooms[code];
  store.rooms[code] = newToken;
  saveStore();
  if (!token) render();
}

function enter(code: string, newToken: string, rejoining = false): void {
  resetRoom();
  token = newToken;
  rememberRoom(code, newToken);
  rejoiningRoom = rejoining;
  setUrl(code);
  render();
  void refresh();
}

function resetRoom(): void {
  roomVisit++;
  if (token) stopVoice();
  channel?.close();
  channel = null;
  channelKey = null;
  clearTimeout(pollTimer);
  inflight = null;
  queue = Promise.resolve();
  token = null;
  view = null;
  clockOffset = 0;
  clockSynced = false;
  expiredFor = null;
  shownRole = false;
  revealEl.hidden = true;
  revealEl.replaceChildren();
  setConnectionLost(false);
  lastKey = '';
  pendingHost = null;
  pendingLeave = false;
  avatarMenu = false;
  avatarSyncedFor = '';
}

function goHome(message?: string): void {
  resetRoom();
  homeTab = 'host';
  homeCode = '';
  setUrl(null);
  renderVoice();
  render();
  if (message) toast(message);
}

function leaveLocal(message?: string): void {
  if (view) delete store.rooms[view.code];
  else for (const [code, t] of Object.entries(store.rooms)) if (t === token) delete store.rooms[code];
  saveStore();
  goHome(message);
}

// Timer: update text in place; ask the server to settle a phase once it expires.
setInterval(() => {
  if (!view?.deadline) return;
  const left = remaining();
  const timer = screen.querySelector<HTMLElement>('#timer');
  const bar = screen.querySelector<HTMLElement>('#timer-bar');
  if (timer) timer.textContent = fmtTime(left);
  if (bar) bar.style.transform = `scaleX(${timeFraction(view, left)})`;
  screen.querySelector('.clock')?.classList.toggle('urgent', isUrgent(left));
  if (left === 0 && expiredFor !== view.deadline) {
    expiredFor = view.deadline;
    const visit = roomVisit;
    setTimeout(() => { if (visit === roomVisit) void refresh(); }, 250 + Math.random() * 600);
  }
}, 250);

document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'visible') void refresh();
  else {
    shownRole = false;
    revealEl.hidden = true;
    render();
    schedulePoll();
  }
});
addEventListener('pageshow', () => { void refresh(); });

// ---------- role reveal ----------
function showRole(): void {
  const role = view?.me.role;
  if (!role) return;
  shownRole = false;
  const info = ROLE_INFO[role];
  revealEl.innerHTML = `
    <div class="reveal-card r-${role}" role="dialog" aria-modal="true" aria-labelledby="reveal-title">
      <p class="eyebrow">Your secret role</p>
      <div class="reveal-icon">${ROLE_ICON[role](44)}</div>
      <h2 id="reveal-title">${info.name}</h2>
      <p>${info.blurb}</p>
      ${partnerLine(view!, 'partners')}
      <p class="hint">${role === 'moderator' ? 'Players see only their own role.' : 'Keep it secret.'}</p>
      <button type="button" class="btn primary" id="reveal-ok">Got it</button>
    </div>`;
  revealEl.hidden = false;
  revealEl.querySelector<HTMLButtonElement>('#reveal-ok')!.focus();
}
revealEl.addEventListener('click', (event) => {
  if ((event.target as HTMLElement).closest('#reveal-ok') || event.target === revealEl) revealEl.hidden = true;
});
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && !revealEl.hidden) revealEl.hidden = true;
});

// ---------- screens ----------
function recentRoomsHtml(): string {
  const codes = Object.keys(store.rooms).reverse();
  if (!codes.length) return '';
  return `<section class="card recent-rooms" aria-labelledby="recent-title">
    <h3 id="recent-title">Recent rooms</h3>
    <p class="muted small">Your saved seats on this browser. Games keep going while you’re away.</p>
    <ul class="recent-list">
      ${codes.map((code) => `<li><span>Room <strong class="room-code">${esc(code)}</strong></span>
        <button type="button" class="btn tiny" data-action="rejoin" data-code="${esc(code)}" aria-label="Rejoin room ${esc(code)}">Rejoin</button></li>`).join('')}
    </ul>
  </section>`;
}

function homeHtml(): string {
  const code = homeCode;
  const name = esc(store.name);
  const tab = homeTab;
  return `
    <section class="home">
      <div class="hero">
        <p class="eyebrow">4–12 players · Free</p>
        <h2>Trust no one.</h2>
        <p class="lede">Secret roles on every phone. Play over any call.</p>
      </div>
      ${recentRoomsHtml()}
      <div class="entry card">
        <div class="tabs" role="tablist">
          <button type="button" role="tab" class="tab" data-tab="host" aria-selected="${tab === 'host'}">Host a game</button>
          <button type="button" role="tab" class="tab" data-tab="join" aria-selected="${tab === 'join'}">Join a game</button>
        </div>
        <form class="entry-form" id="entry" data-mode="${tab}" autocomplete="off" novalidate>
          ${tab === 'join' ? `
          <label class="field"><span>Room code</span>
            <input id="code" name="code" class="code-input" inputmode="text" autocapitalize="characters" spellcheck="false"
              pattern="[A-Za-z]{5}" placeholder="ABCDE" value="${esc(code)}" required /></label>` : ''}
          <label class="field"><span>Your name</span>
            <input id="name" name="name" maxlength="16" autocomplete="nickname" placeholder="e.g. Riya" value="${name}" required /></label>
          ${tab === 'host' ? `
          <fieldset class="modes"><legend>Who runs the game?</legend>
            <label class="mode"><input type="radio" name="mode" value="app" checked />
              <span><strong>App narrates</strong><small>Everyone plays</small></span></label>
            <label class="mode"><input type="radio" name="mode" value="moderator" />
              <span><strong>I'll moderate</strong><small>You see every role</small></span></label>
          </fieldset>` : ''}
          <button type="submit" class="btn primary wide">${tab === 'host' ? 'Create room' : 'Join room'}</button>
        </form>
      </div>
      <ul class="roles-legend" aria-label="Roles">
        ${(['mafia', 'doctor', 'detective', 'villager'] as const).map((r) => `
        <li class="r-${r}" title="${ROLE_INFO[r].blurb}"><span class="ic">${ROLE_ICON[r](18)}</span><strong>${ROLE_INFO[r].name}</strong><small>${ROLE_INFO[r].short}</small></li>`).join('')}
      </ul>
    </section>`;
}

function codeTiles(code: string): string {
  return `<span class="code-tiles" aria-label="Room code ${esc(code.split('').join(' '))}">${[...code].map((c) => `<span>${esc(c)}</span>`).join('')}</span>`;
}

function leaveControls(): string {
  return pendingLeave
    ? `<div class="leave-confirm" role="group" aria-label="Leave permanently?">
        <p class="muted small">This removes your seat. Use “Mafia” above to go home and rejoin later.</p>
        <div class="row">
          <button type="button" class="btn" data-action="confirm-leave">Leave permanently</button>
          <button type="button" class="btn ghost" data-action="cancel-leave">Cancel</button>
        </div>
      </div>`
    : '<button type="button" class="btn ghost" data-action="leave">Leave permanently</button>';
}

function lobbyHtml(v: View): string {
  const players = v.players.filter((p) => !(v.moderated && p.host));
  const isHost = v.me.host;
  const host = v.players.find((p) => p.host);
  const missing = Math.max(0, MIN_PLAYERS - players.length);
  const s = v.settings;
  const dayOptions = [60, 120, 180, 300];
  const pick = s.mafia ?? 0;
  const cap = mafiaCap(Math.max(players.length, MIN_PLAYERS));
  const mafiaHint = cap < 4 ? `${cap + 1} Mafia unlocks at ${playersFor(cap + 1)} players` : '';
  return `
    <section class="lobby layout">
      <div class="main-col">
        <div class="card room-card">
          <p class="eyebrow">Room code</p>
          ${codeTiles(v.code)}
          <div class="row">
            <button type="button" class="btn primary" data-action="share">${ICON.share()} Invite</button>
            <button type="button" class="btn" data-action="copy-code">${ICON.copy()} Copy</button>
          </div>
        </div>
        <div class="card">
          <div class="card-head"><h3>Players</h3><span class="count">${players.length}/${MAX_PLAYERS}</span></div>
          <ul class="people">
            ${v.players.map((p) => `
              <li class="person${p.seat === v.me.seat ? ' me' : ''}">
                ${p.seat === v.me.seat ? myAvatar(v, p) : avatar(p)}
                <span class="pname">${esc(p.name)}${p.seat === v.me.seat ? ' <em>(you)</em>' : ''}</span>
                ${p.host ? `<span class="badge host">${ICON.crown()} ${v.moderated ? 'Moderator' : 'Host'}</span>` : ''}
                <span class="dot${p.online ? ' on' : ''}" role="img" aria-label="${p.online ? 'Online' : 'Away'}" title="${p.online ? 'Online' : 'Away'}"></span>
                ${isHost ? hostControls(v, p) : ''}
              </li>`).join('')}
          </ul>
          ${isHost
            ? `<button type="button" class="btn primary wide" data-action="start" ${missing ? 'disabled' : ''}>${missing ? `Need ${missing} more player${missing === 1 ? '' : 's'}` : 'Start game'}</button>`
            : `<p class="waiting">Waiting for ${esc(host?.name ?? 'the host')}…</p>`}
        </div>
      </div>
      <aside class="side-col">
        <div class="card">
          <h3>Game setup</h3>
          <dl class="setup">
            <div><dt>Narrator</dt><dd>${v.moderated ? esc(host?.name ?? 'Host') : 'App'}</dd></div>
            <div><dt>Roles</dt><dd>${roleMix(players.length, pick).split(' · ').filter(Boolean).map((part) => `<span class="nowrap">${part}</span>`).join(' · ') || `Needs ${MIN_PLAYERS}+ players`}</dd></div>
          </dl>
          <div class="setting">
            <span class="label">Day length</span>
            <div class="seg" role="group" aria-label="Discussion time">
              ${dayOptions.map((d) => `<button type="button" data-action="day" data-value="${d}" aria-pressed="${s.day === d}" ${isHost ? '' : 'disabled'}>${d / 60}m</button>`).join('')}
            </div>
          </div>
          <div class="setting">
            <span class="label">Mafia</span>
            <div class="seg seg-5" role="group" aria-label="Number of Mafia">
              <button type="button" data-action="mafia" data-value="0" aria-pressed="${pick === 0}" ${isHost ? '' : 'disabled'}>Auto</button>
              ${[1, 2, 3, 4].map((n) => `<button type="button" data-action="mafia" data-value="${n}" aria-pressed="${pick !== 0 && Math.min(pick, cap) === n}" ${isHost && n <= cap ? '' : 'disabled'}${n > cap ? ` class="na" title="Needs ${playersFor(n)}+ players"` : ''}>${n}</button>`).join('')}
            </div>
            ${mafiaHint ? `<p class="mafia-hint">${mafiaHint}</p>` : ''}
          </div>
          <label class="toggle">
            <input type="checkbox" data-action="reveal" ${s.reveal ? 'checked' : ''} ${isHost ? '' : 'disabled'} />
            <span>Reveal roles on elimination</span>
          </label>
        </div>
        ${leaveControls()}
      </aside>
    </section>`;
}

function phaseMeta(v: View): { icon: string; label: string } {
  switch (v.phase) {
    case 'night': return { icon: ICON.moon(18), label: `Night ${v.round}` };
    case 'day': return { icon: ICON.sun(18), label: `Day ${v.round}` };
    case 'vote': return { icon: ICON.ballot(18), label: `Vote ${v.round}` };
    default: return { icon: ICON.trophy(18), label: 'Game over' };
  }
}

function pickGrid(v: View, options: Player[], selected: number | null, opts: { action: string; label: string; marks?: Map<number, string[]>; disabled?: boolean; counts?: Map<number, number>; lockSelf?: boolean }): string {
  return `<div class="picks" role="group" aria-label="${esc(opts.label)}">
    ${options.map((p) => {
      const marks = opts.marks?.get(p.seat) ?? [];
      const count = opts.counts?.get(p.seat) ?? 0;
      const self = opts.lockSelf && p.seat === v.me.seat;
      const ally = v.me.role === 'mafia' && p.role === 'mafia' && p.seat !== v.me.seat;
      return `<button type="button" class="pick${selected === p.seat ? ' sel' : ''}${self ? ' self' : ''}${ally ? ' ally' : ''}" data-action="${opts.action}" data-seat="${p.seat}"
        aria-pressed="${selected === p.seat}" ${opts.disabled || self ? 'disabled' : ''}>
        ${avatar(p, ' lg')}
        <span class="pick-name">${esc(p.name)}${p.seat === v.me.seat ? ' <em>(you)</em>' : ''}</span>
        ${ally ? `<span class="ally-tag">${ROLE_ICON.mafia(11)}Partner</span>` : ''}
        ${opts.counts ? `<span class="tally" aria-label="${count} vote${count === 1 ? '' : 's'}">${count || ''}</span>` : ''}
        ${marks.length ? `<span class="marks">${marks.map((m) => esc(m)).join(', ')}</span>` : ''}
      </button>`;
    }).join('')}
  </div>`;
}

function nightPanel(v: View): string {
  const me = v.me;
  const alive = v.players.filter((p) => p.alive && p.role !== 'moderator');
  const mine = v.actions.find((a) => a.actor === me.seat)?.target ?? null;
  if (me.role === 'moderator') {
    const roles = (['mafia', 'doctor', 'detective'] as const).map((role) => {
      const members = v.players.filter((p) => p.role === role && p.alive);
      if (!members.length) return '';
      return members.map((m) => {
        const pick = v.actions.find((a) => a.actor === m.seat);
        return `<li>${roleTag(role)}<span>${esc(m.name)}</span><span class="arrow">→</span><strong>${pick ? esc(playerName(pick.target)) : '<em class="pending">choosing…</em>'}</strong></li>`;
      }).join('');
    }).join('');
    return `<div class="panel"><h3>Night actions</h3><ul class="mod-actions">${roles}</ul>
      <p class="muted">Ends when all have chosen.</p></div>`;
  }
  if (!me.alive || !me.role || me.role === 'villager') {
    return `<div class="panel sleep">
      <div class="sleep-icon">${ICON.moon(48)}</div>
      <h3>${me.alive ? 'Close your eyes' : 'You are out'}</h3>
      <p class="muted">${me.alive ? 'Stay quiet until morning.' : 'No hints. Not even faces.'}</p>
    </div>`;
  }
  if (me.role === 'mafia') {
    const marks = new Map<number, string[]>();
    for (const a of v.actions) {
      if (a.kind !== 'kill' || a.target === null || a.actor === me.seat) continue;
      marks.set(a.target, [...(marks.get(a.target) ?? []), playerName(a.actor)]);
    }
    const partners = partnersOf(v).filter((p) => p.alive);
    return `<div class="panel"><h3>${ICON.target(18)} Choose your target</h3>
      ${partners.length ? `<p class="muted">Agree with ${partners.map((p) => esc(p.name)).join(' and ')}. Ties are random.</p>` : ''}
      ${pickGrid(v, alive.filter((p) => p.role !== 'mafia'), mine, { action: 'act', label: 'Choose a target', marks })}
      ${mine !== null ? `<p class="locked">Target: <strong>${esc(playerName(mine))}</strong></p>` : ''}</div>`;
  }
  if (me.role === 'doctor') {
    return `<div class="panel"><h3>${ICON.shield(18)} Protect someone</h3>
      <p class="muted">You can pick yourself.</p>
      ${pickGrid(v, alive, mine, { action: 'act', label: 'Choose someone to protect' })}
      ${mine !== null ? `<p class="locked">Protecting <strong>${esc(playerName(mine))}</strong></p>` : ''}</div>`;
  }
  return `<div class="panel"><h3>${ICON.search(18)} Investigate someone</h3>
    <p class="muted">You'll know at dawn.</p>
    ${pickGrid(v, alive.filter((p) => p.seat !== me.seat), mine, { action: 'act', label: 'Choose someone to investigate' })}
    ${mine !== null ? `<p class="locked">Investigating <strong>${esc(playerName(mine))}</strong></p>` : ''}</div>`;
}

function nightResult(v: View): string {
  const entry = last(v.log.filter((l) => l.round === v.round && ['death', 'saved', 'quiet'].includes(l.kind)));
  if (!entry) return '';
  const icon = entry.kind === 'death' ? ICON.skull(30) : entry.kind === 'saved' ? ICON.shield(30) : ICON.sun(30);
  return `<div class="headline k-${entry.kind}"><span class="hl-icon">${icon}</span><p>${esc(eventLine(entry, v.players))}</p></div>`;
}

function checkResult(v: View): string {
  const check = v.checks.find((c) => c.round === v.round);
  if (!check || v.me.role !== 'detective') return '';
  return `<div class="secret ${check.mafia ? 'is-mafia' : 'is-town'}">${ICON.search(18)}
    <span>Your investigation: <strong>${esc(playerName(check.seat))}</strong> ${check.mafia ? 'is <b>Mafia</b>.' : 'is <b>not</b> Mafia.'}</span></div>`;
}

function dayPanel(v: View): string {
  const canSkip = v.me.host;
  return `<div class="panel">
    ${nightResult(v)}
    ${checkResult(v)}
    <h3>Discuss</h3>
    <p class="muted">${v.me.alive || v.me.role === 'moderator' ? 'Who is lying? Voting opens when time is up.' : 'Listen only. The living decide.'}</p>
    ${canSkip ? '<button type="button" class="btn primary" data-action="advance">Vote now</button>' : ''}
  </div>`;
}

function votePanel(v: View): string {
  const me = v.me;
  const alive = v.players.filter((p) => p.alive && p.role !== 'moderator');
  const mine = v.votes.find((x) => x.actor === me.seat);
  const counts = new Map<number, number>();
  const marks = new Map<number, string[]>();
  for (const vote of v.votes) {
    if (vote.target === null) continue;
    counts.set(vote.target, (counts.get(vote.target) ?? 0) + 1);
    marks.set(vote.target, [...(marks.get(vote.target) ?? []), playerName(vote.actor)]);
  }
  const skips = v.votes.filter((x) => x.target === null).map((x) => playerName(x.actor));
  const canVote = me.alive && me.role !== 'moderator';
  return `<div class="panel">
    <div class="card-head"><h3>${ICON.ballot(18)} Vote someone out</h3><span class="count">${v.votes.length}/${alive.length} voted</span></div>
    <p class="muted">${canVote ? 'Most votes is out. A tie saves everyone.' : 'Watching the vote.'}</p>
    ${pickGrid(v, alive, mine ? mine.target : null, { action: 'act', label: 'Vote for a player', counts, marks, disabled: !canVote, lockSelf: true })}
    <div class="skip-row">
      ${canVote ? `<button type="button" class="btn${mine && mine.target === null ? ' sel' : ''}" data-action="skip" aria-pressed="${!!mine && mine.target === null}">${ICON.skip()} Skip vote</button>` : ''}
      ${skips.length ? `<span class="muted">Skipped: ${skips.map(esc).join(', ')}</span>` : ''}
    </div>
    ${v.moderated && me.role === 'moderator' ? '<button type="button" class="btn primary" data-action="advance">Close the vote</button>' : ''}
  </div>`;
}

function overPanel(v: View): string {
  const town = v.winner === 'town';
  const mine = v.me.role;
  const won = mine && mine !== 'moderator' ? (ROLE_INFO[mine].team === v.winner) : null;
  return `<div class="panel over ${town ? 'town' : 'mafia'}">
    <div class="winner">${town ? ICON.sun(40) : ICON.mask(40)}
      <h3>${town ? 'The town wins' : 'The Mafia wins'}</h3>
      ${won === null ? '' : `<p>${won ? 'You won.' : 'You lost this one.'}</p>`}</div>
    <ul class="people reveal-all">
      ${v.players.filter((p) => p.role !== 'moderator').map((p) => `
        <li class="person${p.alive ? '' : ' dead'}${p.seat === v.me.seat ? ' me' : ''}">${avatar(p)}<span class="pname">${esc(p.name)}${p.seat === v.me.seat ? ' <em>(you)</em>' : ''}${p.host ? `<span class="host-mark" title="Host" aria-label="Host">${ICON.crown(13)}</span>` : ''}</span>${roleTag(p.role)}${hostControls(v, p)}</li>`).join('')}
    </ul>
    <div class="row over-actions">
      ${v.me.host ? '<button type="button" class="btn primary" data-action="rematch">Play again</button>' : `<p class="waiting">Waiting for ${esc(v.players.find((p) => p.host)?.name ?? 'the host')}…</p>`}
      ${leaveControls()}
    </div>
  </div>`;
}

function roleCard(v: View): string {
  const role = v.me.role;
  if (!role) return '';
  if (role === 'moderator') {
    return `<div class="card role-card r-moderator"><div class="role-face">${ROLE_ICON.moderator(26)}<div><p class="eyebrow">You are</p><strong>Moderator</strong></div></div>
      <p class="muted small">Read the script aloud.</p>
      ${v.phase === 'night' ? '<button type="button" class="btn wide" data-action="advance">End the night now</button>' : ''}</div>`;
  }
  const roleShown = shownRole || v.phase === 'over';
  return `<div class="card role-card r-${role}${roleShown ? ' open' : ''}">
    <button type="button" class="role-toggle" data-action="toggle-role" aria-expanded="${roleShown}">
      <span class="role-face">${roleShown ? ROLE_ICON[role](26) : ICON.eye(22)}
        <span><span class="eyebrow">Your role</span><strong>${roleShown ? ROLE_INFO[role].name : 'Tap to reveal'}</strong></span></span>
    </button>
    ${roleShown ? `<p class="muted small">${ROLE_INFO[role].blurb}</p>
      ${partnerLine(v, 'small partners')}` : ''}
    ${!v.me.alive && v.phase !== 'over' ? '<p class="out-note">You are out of the game.</p>' : ''}
  </div>`;
}

function rosterCard(v: View): string {
  const players = v.players.filter((p) => p.role !== 'moderator');
  const alive = players.filter((p) => p.alive).length;
  return `<div class="card">
    <div class="card-head"><h3>Players</h3><span class="count">${alive} alive</span></div>
    <ul class="people compact">
      ${players.map((p) => `
        <li class="person${p.alive ? '' : ' dead'}${p.seat === v.me.seat ? ' me' : ''}">
          ${avatar(p)}<span class="pname">${esc(p.name)}${p.seat === v.me.seat ? ' <em>(you)</em>' : ''}${p.host ? `<span class="host-mark" title="Host" aria-label="Host">${ICON.crown(13)}</span>` : ''}</span>
          ${p.role && (p.seat !== v.me.seat || v.phase === 'over') ? roleTag(p.role) : ''}
          ${p.alive ? `<span class="dot${p.online ? ' on' : ''}" role="img" aria-label="${p.online ? 'Online' : 'Away'}" title="${p.online ? 'Online' : 'Away'}"></span>` : `<span class="out" role="img" aria-label="Eliminated">${ICON.skull(14)}</span>`}
          ${hostControls(v, p)}
        </li>`).join('')}
    </ul>
  </div>`;
}

function storyCard(v: View): string {
  const entries = v.log.filter((l) => l.kind !== 'start' && l.kind !== 'win');
  if (!entries.length) return '';
  return `<div class="card"><h3>Story so far</h3><ol class="story">
    ${entries.slice().reverse().map((l) => `<li class="k-${l.kind}"><span class="when">${l.kind === 'lynch' || l.kind === 'novote' ? 'Day' : 'Night'} ${l.round}</span>${esc(eventLine(l, v.players))}</li>`).join('')}
  </ol></div>`;
}

// Players get a one-line status; the panel below already says what to do. Moderators keep the full read-aloud script.
function playerScript(v: View): string {
  if (v.phase === 'over') return phaseScript(v);
  if (v.phase !== 'night') return '';
  const verdict = last(v.log.filter((l) => l.round === v.round - 1 && (l.kind === 'lynch' || l.kind === 'novote')));
  return `${verdict ? `${eventLine(verdict, v.players)} ` : ''}Night falls.`;
}

type Cue = { icon: string; text: string; tone?: 'out' | 'hush' };

// The few words each player needs right now, as signs. Role-neutral, so a glance at someone's screen leaks nothing.
function cues(v: View): Cue[] {
  const me = v.me;
  if (v.phase === 'over') return [];
  if (me.role === 'moderator') {
    const step = v.phase === 'night' ? { icon: ICON.hourglass(16), text: 'Wait for picks' }
      : v.phase === 'day' ? { icon: ICON.chat(16), text: 'Run the talk' }
      : { icon: ICON.ballot(16), text: 'Close the vote' };
    return [{ icon: ICON.speaker(16), text: 'Read aloud' }, step];
  }
  if (!me.alive) return [{ icon: ICON.skull(16), text: 'You’re out', tone: 'out' }, { icon: ICON.muted(16), text: 'Stay silent', tone: 'hush' }, { icon: ICON.eye(16), text: 'Just watch' }];
  if (v.phase === 'night') {
    const acts = me.role === 'mafia' || me.role === 'doctor' || me.role === 'detective';
    const picked = v.actions.some((a) => a.actor === me.seat);
    return [
      acts ? (picked ? { icon: ICON.hourglass(16), text: 'Wait for dawn' } : { icon: ICON.eye(16), text: 'Pick secretly' }) : { icon: ICON.moon(16), text: 'Eyes closed' },
      { icon: ICON.muted(16), text: 'Stay silent', tone: 'hush' },
    ];
  }
  if (v.phase === 'day') return [{ icon: ICON.chat(16), text: 'Discuss' }, { icon: ICON.search(16), text: 'Find the Mafia' }];
  const voted = v.votes.some((x) => x.actor === me.seat);
  return [voted ? { icon: ICON.hourglass(16), text: 'Voted · wait' } : { icon: ICON.ballot(16), text: 'Vote now' }, { icon: ICON.skip(16), text: 'Tie = no one out' }];
}

function cuesHtml(v: View): string {
  const list = cues(v);
  if (!list.length) return '';
  return `<ul class="cues" aria-label="What to do now">${list.map((c) => `<li class="cue${c.tone ? ` ${c.tone}` : ''}">${c.icon}<span>${c.text}</span></li>`).join('')}</ul>`;
}

function gameHtml(v: View): string {
  const meta = phaseMeta(v);
  const timed = v.phase !== 'over' && v.deadline;
  const left = remaining();
  const script = v.me.role === 'moderator' ? phaseScript(v) : playerScript(v);
  const panel = v.phase === 'night' ? nightPanel(v) : v.phase === 'day' ? dayPanel(v) : v.phase === 'vote' ? votePanel(v) : overPanel(v);
  return `
    <div class="room-tools" role="group" aria-label="Room sharing">
      <button type="button" class="btn tiny ghost" data-action="copy-code" aria-label="Copy room code ${esc(v.code)}">
        Room <strong class="room-code">${esc(v.code)}</strong>${ICON.copy(16)}
      </button>
      <button type="button" class="btn tiny" data-action="share">${ICON.share()} Share</button>
    </div>
    <section class="game layout">
      <div class="main-col">
        <div class="status card">
          <div class="status-top">
            <span class="phase-pill p-${v.phase}">${meta.icon}${meta.label}</span>
            ${timed ? `<span class="clock${isUrgent(left) ? ' urgent' : ''}"><span id="timer">${fmtTime(left)}</span></span>` : ''}
          </div>
          ${timed ? `<div class="timer-track" aria-hidden="true"><span id="timer-bar" style="transform:scaleX(${timeFraction(v, left)})"></span></div>` : ''}
          ${cuesHtml(v)}
          ${script ? `<p class="script${v.me.role === 'moderator' ? ' read' : ''}">${v.me.role === 'moderator' ? '<span class="eyebrow">Read aloud</span>' : ''}${esc(script)}</p>` : ''}
        </div>
        ${panel}
      </div>
      <aside class="side-col">
        ${roleCard(v)}
        ${v.phase === 'over' ? '' : rosterCard(v)}
        ${storyCard(v)}
      </aside>
    </section>`;
}

function renderKey(v: View | null): string {
  if (!v) return token ? `loading:${roomVisit}` : JSON.stringify(['home', homeTab, homeCode, Object.keys(store.rooms)]);
  const { now: _now, ...rest } = v;
  void _now;
  return JSON.stringify([rest, shownRole, pendingHost, pendingLeave, avatarMenu]);
}

function render(): void {
  renderBack();
  document.body.dataset.phase = view?.phase ?? (token ? 'loading' : 'home');
  const key = renderKey(view);
  if (key === lastKey) return;
  lastKey = key;
  const focusKey = (document.activeElement as HTMLElement | null)?.closest<HTMLElement>('[data-action][data-seat], [data-action]');
  const focusSelector = focusKey
    ? `[data-action="${focusKey.dataset.action}"]${focusKey.dataset.seat ? `[data-seat="${focusKey.dataset.seat}"]` : ''}${focusKey.dataset.value ? `[data-value="${focusKey.dataset.value}"]` : ''}`
    : null;
  screen.innerHTML = !view
    ? token
      ? `<div class="loading-screen"><span class="spinner"></span>${rejoiningRoom ? 'Rejoining' : 'Opening'} your room…</div>`
      : homeHtml()
    : view.phase === 'lobby' ? lobbyHtml(view) : gameHtml(view);
  // Only the opening render animates the avatar picker; live updates redraw it in place.
  avatarMenuFresh = false;
  if (focusSelector) screen.querySelector<HTMLElement>(focusSelector)?.focus({ preventScroll: true });
  if (!view && !token) {
    const focusTarget = screen.querySelector<HTMLInputElement>(homeTab === 'join' && !homeCode ? '#code' : '#name');
    if (focusTarget && matchMedia('(hover: hover)').matches) focusTarget.focus({ preventScroll: true });
  }
}

// ---------- events ----------
screen.addEventListener('click', (event) => {
  const tab = (event.target as HTMLElement).closest<HTMLElement>('[data-tab]');
  if (tab) {
    const name = screen.querySelector<HTMLInputElement>('#name')?.value;
    const code = screen.querySelector<HTMLInputElement>('#code')?.value;
    if (name !== undefined) store.name = name.slice(0, 16);
    if (code !== undefined) homeCode = code;
    homeTab = tab.dataset.tab === 'join' ? 'join' : 'host';
    render();
    return;
  }
  const button = (event.target as HTMLElement).closest<HTMLButtonElement>('button[data-action]');
  if (!button || button.disabled) return;
  if (button.dataset.action === 'rejoin' && !token) {
    const code = button.dataset.code ?? '';
    if (store.rooms[code]) enter(code, store.rooms[code], true);
    return;
  }
  if (!view || !token) return;
  const seat = Number(button.dataset.seat);
  const t = token;
  const act = (target: number | null) => {
    const { phase, round } = view!;
    void run(() => api.act(t, target, phase, round), button, (next) => apply(next, true));
  };
  switch (button.dataset.action) {
    case 'act':
      if (view.phase === 'vote' && seat === view.me.seat) return;
      act(seat);
      break;
    case 'skip':
      act(null);
      break;
    case 'start':
      void run(() => api.host(t, 'start'), button, (next) => apply(next, true));
      break;
    case 'advance': {
      const { phase, round } = view;
      void run(() => api.host(t, 'advance', { phase, round }), button, (next) => {
        apply(next, true);
        track('host_action', 'advance');
      });
      break;
    }
    case 'rematch':
      void run(() => api.host(t, 'rematch'), button, (next) => { apply(next, true); track('host_action', 'rematch'); });
      break;
    case 'kick':
      void run(() => api.host(t, 'kick', { seat }), button, (next) => { apply(next, true); track('host_action', 'kick'); });
      break;
    case 'offer-host':
      pendingHost = seat;
      render();
      screen.querySelector<HTMLElement>(`[data-action="transfer"][data-seat="${seat}"]`)?.focus();
      break;
    case 'cancel-transfer':
      pendingHost = null;
      render();
      screen.querySelector<HTMLElement>(`[data-action="offer-host"][data-seat="${seat}"]`)?.focus();
      break;
    case 'transfer': {
      const name = playerName(seat);
      const title = view.moderated ? 'moderator' : 'host';
      pendingHost = null;
      void run(() => api.host(t, 'transfer', { seat }), button, (next) => {
        apply(next, true);
        track('host_action', 'transfer');
        toast(`${name} is now the ${title}.`);
      });
      break;
    }
    case 'day': {
      const day = Number(button.dataset.value);
      void run(() => api.host(t, 'settings', { day }), button, (next) => {
        apply(next, true);
        track('setting', 'day', day);
      });
      break;
    }
    case 'mafia': {
      const mafia = Number(button.dataset.value);
      void run(() => api.host(t, 'settings', { mafia }), button, (next) => {
        apply(next, true);
        track('setting', 'mafia', mafia);
      });
      break;
    }
    case 'avatar-menu':
      avatarMenu = !avatarMenu;
      if (avatarMenu) track('avatar_picker');
      avatarMenuFresh = avatarMenu;
      render();
      if (avatarMenu) screen.querySelector<HTMLElement>('.av-opt[aria-pressed="true"]')?.focus({ preventScroll: true });
      break;
    case 'avatar':
      pickAvatar(validAvatar(Number(button.dataset.value)));
      break;
    case 'toggle-role':
      shownRole = !shownRole;
      render();
      break;
    case 'share': void share(view.code); break;
    case 'copy-code': void copy(view.code, 'Room code copied'); break;
    case 'leave':
      pendingLeave = true;
      render();
      screen.querySelector<HTMLElement>('[data-action="confirm-leave"]')?.focus();
      break;
    case 'cancel-leave':
      pendingLeave = false;
      render();
      screen.querySelector<HTMLElement>('[data-action="leave"]')?.focus();
      break;
    case 'confirm-leave':
      void run(() => api.leave(t), button, () => {
        track('room_left');
        channel?.ping();
        leaveLocal('You left the room.');
      });
      break;
  }
});

document.addEventListener('click', (event) => {
  if (avatarMenu && !(event.target as HTMLElement).closest?.('.av-wrap')) closeAvatarMenu(false);
});

function previewAvatar(target: EventTarget | null): void {
  const option = (target as HTMLElement | null)?.closest<HTMLButtonElement>('.av-opt');
  const caption = screen.querySelector<HTMLElement>('.av-caption');
  if (!option || !caption) return;
  const name = caption.querySelector<HTMLElement>('strong');
  const tagline = caption.querySelector<HTMLElement>('small');
  if (name) name.textContent = option.dataset.name ?? '';
  if (tagline) tagline.textContent = option.dataset.tagline ?? '';
}
screen.addEventListener('pointerover', (event) => previewAvatar(event.target));
screen.addEventListener('focusin', (event) => previewAvatar(event.target));

screen.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && avatarMenu) { closeAvatarMenu(true); return; }
  if (event.key === 'Escape' && pendingLeave) {
    pendingLeave = false;
    render();
    screen.querySelector<HTMLElement>('[data-action="leave"]')?.focus();
    return;
  }
  if (event.key !== 'Escape' || pendingHost === null) return;
  const seat = pendingHost;
  pendingHost = null;
  render();
  screen.querySelector<HTMLElement>(`[data-action="offer-host"][data-seat="${seat}"]`)?.focus();
});

screen.addEventListener('change', (event) => {
  const input = event.target as HTMLInputElement;
  if (input.dataset.action === 'reveal' && view && token) {
    const t = token;
    const reveal = input.checked;
    void run(() => api.host(t, 'settings', { reveal }), undefined, (next) => {
      apply(next, true);
      track('setting', 'reveal', Number(reveal));
    });
  }
});

screen.addEventListener('input', (event) => {
  const input = event.target as HTMLInputElement;
  if (input.id === 'code') input.value = input.value.toUpperCase().replace(/[^A-Z]/g, '').slice(0, 5);
});

screen.addEventListener('submit', (event) => {
  event.preventDefault();
  const form = event.target as HTMLFormElement;
  const name = (form.querySelector<HTMLInputElement>('#name')?.value ?? '').trim();
  const code = (form.querySelector<HTMLInputElement>('#code')?.value ?? '').trim().toUpperCase();
  const submit = form.querySelector<HTMLButtonElement>('button[type="submit"]');
  if (!name) { toast('Enter your name first.'); form.querySelector<HTMLInputElement>('#name')?.focus(); return; }
  store.name = name.slice(0, 16);
  saveStore();
  if (form.dataset.mode === 'join') {
    if (!/^[A-Z]{5}$/.test(code)) { toast('Room codes are 5 letters.'); form.querySelector<HTMLInputElement>('#code')?.focus(); return; }
    if (store.rooms[code]) { enter(code, store.rooms[code], true); return; }
    track('room_join_attempt');
    void run(async () => {
      const joined = await api.join(code, name);
      rememberRoom(joined.code, joined.token);
      track('room_joined');
      return joined;
    }, submit, (joined) => {
      enter(joined.code, joined.token);
    });
  } else {
    const moderated = form.querySelector<HTMLInputElement>('input[name="mode"]:checked')?.value === 'moderator';
    track('room_create_attempt', moderated ? 'moderator' : 'app');
    void run(async () => {
      const created = await api.create(name, moderated);
      rememberRoom(created.code, created.token);
      track('room_created', moderated ? 'moderator' : 'app');
      return created;
    }, submit, (created) => {
      enter(created.code, created.token);
    });
  }
});

async function copy(text: string, message: string): Promise<void> {
  const visit = roomVisit;
  const copied = await copyToClipboard(text);
  if (visit === roomVisit) toast(copied ? message : `Couldn't copy automatically: ${text}`);
}

async function share(code: string): Promise<void> {
  const visit = roomVisit;
  const url = inviteUrl(code);
  const text = `Join my Mafia game on Tiny Arcade. Room code: ${code}`;
  if (navigator.share) {
    try { await navigator.share({ title: 'Mafia — Tiny Arcade', text, url }); return; } catch (error) {
      if (error && typeof error === 'object' && 'name' in error && error.name === 'AbortError') return;
    }
  }
  if (visit === roomVisit) await copy(url, 'Invite link copied');
}

// ---------- boot ----------
renderVoice();
// Load the Supabase SDK during idle time so it's ready before the first create/join
// tap, instead of that tap paying for a cold import() of a 227KB module.
(window.requestIdleCallback ?? ((cb: () => void) => { setTimeout(cb, 200); }))(() => warm());
const urlCode = codeFromUrl();
const resume = urlCode ? store.rooms[urlCode] : null;
if (resume) {
  enter(urlCode, resume, true);
} else {
  render();
}
