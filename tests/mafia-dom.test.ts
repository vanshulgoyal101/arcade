import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { mountGame, click, gameEnv } from './helpers/dom';
import type { View, Player, Role } from '../mafia/src/api';

const api = vi.hoisted(() => ({
  create: vi.fn(),
  join: vi.fn(),
  state: vi.fn(),
  act: vi.fn(),
  host: vi.fn(),
  leave: vi.fn(),
  avatar: vi.fn(),
}));

const narrator = vi.hoisted(() => ({ stopVoice: vi.fn() }));
const realtime = vi.hoisted(() => ({ live: vi.fn(), close: vi.fn() }));

vi.mock('../mafia/src/api', () => ({
  api,
  live: realtime.live,
  warm: vi.fn(),
  ApiError: class ApiError extends Error {
    code: string;
    constructor(code: string, message = code) { super(message); this.code = code; }
  },
}));

vi.mock('../mafia/src/narrator', async (importOriginal) => ({
  ...await importOriginal<typeof import('../mafia/src/narrator')>(),
  stopVoice: narrator.stopVoice,
}));

const TOK = '11111111-2222-3333-4444-555555555555';
const NAMES = ['Asha', 'Bilal', 'Chen', 'Dev', 'Esme'];

function player(seat: number, overrides: Partial<Player> = {}): Player {
  return { seat, name: NAMES[seat - 1], host: seat === 1, alive: true, online: true, role: null, ...overrides };
}

function makeView(overrides: Partial<View> = {}): View {
  return {
    code: 'ABCDE',
    channel: '00000000-0000-0000-0000-000000000000',
    phase: 'lobby',
    round: 0,
    version: 1,
    moderated: false,
    settings: { day: 180, night: 45, vote: 60, reveal: true },
    winner: null,
    now: Date.now(),
    deadline: null,
    me: { seat: 1, name: 'Asha', host: true, role: null, alive: true },
    players: NAMES.map((_, i) => player(i + 1)),
    actions: [],
    votes: [],
    checks: [],
    log: [],
    ...overrides,
  };
}

const screen = (app: HTMLElement) => app.querySelector<HTMLElement>('#screen')!;

const flush = async () => {
  for (let i = 0; i < 5; i++) await Promise.resolve();
};

const load = (seed?: () => void) => mountGame(() => import('../mafia/src/main.ts'), seed);

const rejoin = (view: View) => {
  history.replaceState(null, '', `/mafia/?room=${view.code}`);
  api.state.mockResolvedValue(view);
  return load(() => localStorage.setItem('mafia.v1', JSON.stringify({ name: view.me.name, rooms: { [view.code]: TOK } })));
};

describe('mafia/dom', () => {
  gameEnv();

  beforeEach(() => {
    window.arcadeTrack = vi.fn();
    for (const fn of Object.values(api)) fn.mockReset();
    narrator.stopVoice.mockReset();
    realtime.close.mockReset();
    realtime.live.mockReset().mockResolvedValue({ ping() {}, close: realtime.close, connected: false });
    globalThis.matchMedia = ((q: string) => ({ matches: false, media: q, addEventListener() {}, removeEventListener() {} })) as unknown as typeof matchMedia;
    history.replaceState(null, '', '/mafia/');
  });
  afterEach(() => { delete window.arcadeTrack; });

  it('boots on the host form with both narration modes', async () => {
    const app = await load();
    expect(app.querySelector('#entry')?.getAttribute('data-mode')).toBe('host');
    expect(app.querySelectorAll('input[name="mode"]').length).toBe(2);
    expect(app.querySelectorAll('.roles-legend li').length).toBe(4);
  });

  it('opens the join tab when the link carries a room code', async () => {
    history.replaceState(null, '', '/mafia/?room=xyzab');
    const app = await load();
    expect(app.querySelector<HTMLInputElement>('#code')?.value).toBe('XYZAB');
  });

  it('requires a name before creating a room', async () => {
    const app = await load();
    app.querySelector('#entry')!.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    expect(api.create).not.toHaveBeenCalled();
    expect(app.querySelector('#toast')?.textContent).toMatch(/name/i);
  });

  it('creates a moderated room and lands in the lobby', async () => {
    api.create.mockResolvedValue({ code: 'ABCDE', token: TOK });
    api.state.mockResolvedValue(makeView({ moderated: true }));
    const app = await load();
    app.querySelector<HTMLInputElement>('#name')!.value = 'Asha';
    app.querySelector<HTMLInputElement>('input[value="moderator"]')!.checked = true;
    app.querySelector('#entry')!.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    await flush();
    expect(api.create).toHaveBeenCalledWith('Asha', true);
    expect(window.arcadeTrack).toHaveBeenCalledWith('room_create_attempt', 'moderator', 0);
    expect(window.arcadeTrack).toHaveBeenCalledWith('room_created', 'moderator', 0);
    expect(location.search).toBe('?room=ABCDE');
    expect(JSON.parse(localStorage.getItem('mafia.v1')!).rooms.ABCDE).toBe(TOK);
    expect(app.querySelectorAll('.code-tiles span').length).toBe(5);
    expect(app.querySelector('.badge.host')?.textContent).toMatch(/Moderator/);
  });

  it('shows connection loss while retrying and recovers when the browser comes online', async () => {
    history.replaceState(null, '', '/mafia/?room=ABCDE');
    api.state.mockRejectedValueOnce(new Error('offline'));
    const app = await load(() => localStorage.setItem('mafia.v1', JSON.stringify({ name: 'Asha', rooms: { ABCDE: TOK } })));
    await flush();
    expect(app.querySelector('#connection')?.hasAttribute('hidden')).toBe(false);
    expect(app.querySelector('#connection')?.textContent).toMatch(/Connection lost/);
    expect(app.querySelector('.loading-screen')?.textContent).toMatch(/Rejoining your room/);

    api.state.mockResolvedValue(makeView());
    window.dispatchEvent(new Event('online'));
    await flush();
    expect(api.state.mock.calls.length).toBeGreaterThanOrEqual(2);
    expect(app.querySelector('#connection')?.hasAttribute('hidden')).toBe(true);
    expect(app.querySelector('.room-card')).not.toBeNull();
  });

  it('shows an opening state while the first room view loads', async () => {
    api.create.mockResolvedValue({ code: 'ABCDE', token: TOK });
    api.state.mockReturnValue(new Promise(() => {}));
    const app = await load();
    app.querySelector<HTMLInputElement>('#name')!.value = 'Asha';
    app.querySelector('#entry')!.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    await flush();
    expect(app.querySelector('.loading-screen')?.textContent).toMatch(/Opening your room/);
  });

  it('validates the room code before joining', async () => {
    const app = await load();
    click(app.querySelector('[data-tab="join"]')!);
    app.querySelector<HTMLInputElement>('#name')!.value = 'Bilal';
    app.querySelector<HTMLInputElement>('#code')!.value = 'AB';
    app.querySelector('#entry')!.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    expect(api.join).not.toHaveBeenCalled();
    expect(app.querySelector('#toast')?.textContent).toMatch(/5 letters/);
  });

  it('lets the host start once four players are in', async () => {
    api.host.mockResolvedValue(makeView());
    const app = await rejoin(makeView());
    await flush();
    const start = app.querySelector<HTMLButtonElement>('[data-action="start"]')!;
    expect(start.disabled).toBe(false);
    expect(app.querySelectorAll('[data-action="kick"]').length).toBe(4);
    click(start);
    await flush();
    expect(api.host).toHaveBeenCalledWith(TOK, 'start');
  });

  it('lets the host pick how many Mafia, limited by the table size', async () => {
    const six = [...NAMES.map((_, i) => player(i + 1)), { ...player(6), name: 'Farah' }];
    const tuned = makeView({ version: 2, players: six, settings: { day: 180, night: 45, vote: 60, reveal: true, mafia: 2 } });
    api.host.mockResolvedValue(tuned);
    const app = await rejoin(makeView({ players: six }));
    await flush();
    const seg = [...app.querySelectorAll<HTMLButtonElement>('[data-action="mafia"]')];
    expect(seg.map((b) => b.textContent)).toEqual(['Auto', '1', '2', '3', '4']);
    expect(seg.map((b) => b.disabled)).toEqual([false, false, false, true, true]);
    expect(seg[3].title).toBe('Needs 9+ players');
    expect(seg[0].getAttribute('aria-pressed')).toBe('true');
    expect(app.querySelector('.mafia-hint')?.textContent).toBe('3 Mafia unlocks at 9 players');
    expect(app.querySelector('.setup')?.textContent).toMatch(/1 Mafia.*3 Villagers/);
    click(seg[2]);
    await flush();
    expect(api.host).toHaveBeenCalledWith(TOK, 'settings', { mafia: 2 });
    expect(app.querySelector('[data-action="mafia"][data-value="2"]')?.getAttribute('aria-pressed')).toBe('true');
    expect(app.querySelector('.setup')?.textContent).toMatch(/2 Mafia.*2 Villagers/);
  });

  it('allows only one Mafia below six players', async () => {
    const app = await rejoin(makeView());
    await flush();
    const seg = [...app.querySelectorAll<HTMLButtonElement>('[data-action="mafia"]')];
    expect(seg.map((b) => b.disabled)).toEqual([false, false, true, true, true]);
    expect(app.querySelector('.mafia-hint')?.textContent).toBe('2 Mafia unlocks at 6 players');
  });

  it('works out a fair Mafia count for every table size', async () => {
    const { mafiaCount, mafiaCap, playersFor } = await import('../mafia/src/main.ts');
    expect([4, 5, 6, 7, 8, 9, 10, 11, 12].map((n) => mafiaCount(n))).toEqual([1, 1, 1, 2, 2, 2, 3, 3, 3]);
    expect([4, 5, 6, 7, 8, 9, 10, 11, 12].map(mafiaCap)).toEqual([1, 1, 2, 2, 2, 3, 3, 3, 4]);
    expect([1, 2, 3, 4].map(playersFor)).toEqual([4, 6, 9, 12]);
    for (let n = 4; n <= 12; n++) {
      for (let pick = 0; pick <= 4; pick++) {
        const m = mafiaCount(n, pick);
        // Even after the first night's kill, the town still outnumbers the Mafia.
        expect(n - m - 1).toBeGreaterThan(m);
        expect(mafiaCap(playersFor(m))).toBeGreaterThanOrEqual(m);
      }
    }
  });

  it('blocks starting with too few players and hides host controls from guests', async () => {
    const few = makeView({ players: NAMES.slice(0, 3).map((_, i) => player(i + 1)) });
    let app = await rejoin(few);
    await flush();
    expect(app.querySelector<HTMLButtonElement>('[data-action="start"]')!.disabled).toBe(true);
    expect(app.querySelector('[data-action="start"]')!.textContent).toMatch(/1 more player/);

    app = await rejoin(makeView({ me: { seat: 2, name: 'Bilal', host: false, role: null, alive: true } }));
    await flush();
    expect(app.querySelector('[data-action="start"]')).toBeNull();
    expect(app.querySelector('[data-action="kick"]')).toBeNull();
    expect(app.querySelector('.waiting')?.textContent).toMatch(/Asha/);
  });

  const night = (role: Role, players: Player[] = NAMES.map((_, i) => player(i + 1))) =>
    makeView({
      phase: 'night', round: 1, version: 3, deadline: Date.now() + 45000,
      me: { seat: 2, name: 'Bilal', host: false, role, alive: true },
      players: players.map((p) => (p.seat === 2 ? { ...p, role } : p)),
      log: [{ round: 1, kind: 'start', seat: null, role: null }],
    });

  it('shows the role reveal and hides other players\u2019 roles from a villager', async () => {
    const app = await rejoin(night('villager'));
    await flush();
    expect(app.querySelector('.panel.sleep')).not.toBeNull();
    expect(app.querySelectorAll('[data-action="act"]').length).toBe(0);
    expect(app.querySelectorAll('.people .role-tag, .people [class*="tag"]').length).toBe(0);
    expect(app.querySelector('#reveal')?.textContent).toMatch(/Villager/);
  });

  it('lets the Mafia pick only non-Mafia targets and see partner picks', async () => {
    const players = NAMES.map((_, i) => player(i + 1));
    players[3] = { ...players[3], role: 'mafia' };
    const view = night('mafia', players);
    view.actions = [{ actor: 4, kind: 'kill', target: 3 }];
    api.act.mockResolvedValue(view);
    const app = await rejoin(view);
    await flush();
    const seats = [...app.querySelectorAll<HTMLElement>('[data-action="act"]')].map((b) => Number(b.dataset.seat));
    expect(seats).toEqual([1, 3, 5]);
    expect(app.querySelector('[data-seat="3"] .marks')?.textContent).toBe('Dev');
    click(app.querySelector('[data-action="act"][data-seat="5"]')!);
    await flush();
    expect(api.act).toHaveBeenCalledWith(TOK, 5, 'night', 1);
  });

  it('explains a pick that lands after the phase closed and refreshes', async () => {
    const { ApiError } = await import('../mafia/src/api');
    const app = await rejoin(night('doctor'));
    await flush();
    api.act.mockRejectedValue(new ApiError('phase_closed', 'Too late — that phase had already ended.'));
    const calls = api.state.mock.calls.length;
    click(app.querySelector('[data-action="act"][data-seat="3"]')!);
    await flush();
    await flush();
    expect(app.querySelector('#toast')?.textContent).toMatch(/Too late/);
    expect(api.state.mock.calls.length).toBeGreaterThan(calls);
  });

  it('signs what to do now in a few role-neutral words', async () => {
    const cueText = (app: HTMLElement) => [...app.querySelectorAll('.cues .cue')].map((c) => c.textContent!.trim());
    const villager = await rejoin(night('villager'));
    await flush();
    expect(cueText(villager)).toEqual(['Eyes closed', 'Stay silent']);

    const roleCues: string[][] = [];
    for (const role of ['mafia', 'doctor', 'detective'] as const) {
      const app = await rejoin(night(role));
      await flush();
      roleCues.push(cueText(app));
    }
    expect(roleCues).toEqual(Array(3).fill(['Pick secretly', 'Stay silent']));

    const picked = night('doctor');
    picked.actions = [{ actor: 2, kind: 'save', target: 3 }];
    const pickedApp = await rejoin(picked);
    await flush();
    expect(cueText(pickedApp)[0]).toBe('Wait for dawn');

    const me = { seat: 2, name: 'Bilal', host: false, role: 'villager' as Role, alive: true };
    const day = await rejoin(makeView({ phase: 'day', round: 1, deadline: Date.now() + 60000, me }));
    await flush();
    expect(cueText(day)).toEqual(['Discuss', 'Find the Mafia']);

    const vote = makeView({ phase: 'vote', round: 1, deadline: Date.now() + 60000, me });
    const voteApp = await rejoin(vote);
    await flush();
    expect(cueText(voteApp)).toEqual(['Vote now', 'Tie = no one out']);
    const votedApp = await rejoin({ ...vote, votes: [{ actor: 2, target: 3 }] });
    await flush();
    expect(cueText(votedApp)[0]).toBe('Voted · wait');

    const players = NAMES.map((_, i) => player(i + 1, i === 1 ? { alive: false } : {}));
    const out = await rejoin(makeView({ phase: 'day', round: 1, deadline: Date.now() + 60000, me: { ...me, alive: false }, players }));
    await flush();
    expect(cueText(out)).toEqual(['You’re out', 'Stay silent', 'Just watch']);
    expect(out.querySelector('.cue.out')).not.toBeNull();
    expect(out.querySelector('.panel')?.textContent).toMatch(/Listen only/);

    const mod = await rejoin(makeView({ phase: 'night', round: 1, moderated: true, deadline: Date.now() + 45000, me: { seat: 1, name: 'Asha', host: true, role: 'moderator', alive: true } }));
    await flush();
    expect(cueText(mod)).toEqual(['Read aloud', 'Wait for picks']);

    const over = await rejoin(makeView({ phase: 'over', round: 2, winner: 'town', me }));
    await flush();
    expect(over.querySelector('.cues')).toBeNull();
  });

  it('lets the Doctor protect anyone including themselves', async () => {
    const app = await rejoin(night('doctor'));
    await flush();
    expect(app.querySelectorAll('[data-action="act"]').length).toBe(5);
  });

  it('keeps the Detective from investigating themselves', async () => {
    const app = await rejoin(night('detective'));
    await flush();
    const seats = [...app.querySelectorAll<HTMLElement>('[data-action="act"]')].map((b) => Number(b.dataset.seat));
    expect(seats).not.toContain(2);
    expect(seats.length).toBe(4);
  });

  it('tallies votes and disables voting for yourself', async () => {
    const view = makeView({
      phase: 'vote', round: 1, version: 5, deadline: Date.now() + 60000,
      me: { seat: 2, name: 'Bilal', host: false, role: 'villager', alive: true },
      votes: [{ actor: 1, target: 3 }, { actor: 4, target: 3 }, { actor: 5, target: null }],
    });
    const app = await rejoin(view);
    await flush();
    expect(app.querySelector('[data-seat="3"] .tally')?.textContent).toBe('2');
    expect(app.querySelector('.count')?.textContent).toMatch('3/5');
    expect(app.querySelector<HTMLButtonElement>('[data-action="act"][data-seat="2"]')!.disabled).toBe(true);
    expect(app.querySelector<HTMLButtonElement>('[data-action="act"][data-seat="3"]')!.disabled).toBe(false);
    expect(app.querySelector('.skip-row')?.textContent).toMatch(/Esme/);
  });

  it('marks Mafia partners in the vote and on the role card, and tells a lone Mafia', async () => {
    const me = { seat: 2, name: 'Bilal', host: false, role: 'mafia' as Role, alive: true };
    const view = makeView({
      phase: 'vote', round: 2, version: 6, deadline: Date.now() + 60000, me,
      players: NAMES.map((_, i) => player(i + 1, { role: i === 1 || i === 3 || i === 4 ? 'mafia' : null, alive: i !== 4 })),
    });
    let app = await rejoin(view);
    await flush();
    expect(app.querySelector('[data-seat="4"]')?.classList.contains('ally')).toBe(true);
    expect(app.querySelector('[data-seat="4"] .ally-tag')?.textContent).toBe('Partner');
    expect(app.querySelector('[data-seat="2"] .ally-tag')).toBeNull();
    expect(app.querySelector('[data-seat="3"] .ally-tag')).toBeNull();
    click(app.querySelector('[data-action="toggle-role"]')!);
    expect(app.querySelector('.role-card .partners')?.textContent).toBe('Your partners: Dev, Esme (out)');

    app = await rejoin(makeView({
      phase: 'day', round: 1, version: 3, deadline: Date.now() + 60000, me,
      players: NAMES.map((_, i) => player(i + 1, { role: i === 1 ? 'mafia' : null })),
    }));
    await flush();
    click(app.querySelector('[data-action="toggle-role"]')!);
    expect(app.querySelector('.role-card .partners')?.textContent).toBe('You are the only Mafia. Work alone.');
    expect(app.querySelector('.ally-tag')).toBeNull();
  });

  it('hides a revealed secret role when the app goes into the background', async () => {
    const app = await rejoin(makeView({
      phase: 'day', round: 1, version: 3, deadline: Date.now() + 60000,
      me: { seat: 2, name: 'Bilal', host: false, role: 'mafia', alive: true },
      players: NAMES.map((_, i) => player(i + 1, { role: i === 1 ? 'mafia' : null })),
    }));
    await flush();
    click(app.querySelector('[data-action="toggle-role"]')!);
    expect(app.querySelector('[data-action="toggle-role"]')?.getAttribute('aria-expanded')).toBe('true');

    Object.defineProperty(document, 'visibilityState', { configurable: true, value: 'hidden' });
    document.dispatchEvent(new Event('visibilitychange'));
    expect(app.querySelector('[data-action="toggle-role"]')?.getAttribute('aria-expanded')).toBe('false');
    expect(app.querySelector('.role-card')?.textContent).toMatch(/Tap to reveal/);
    Object.defineProperty(document, 'visibilityState', { configurable: true, value: 'visible' });
  });

  it('escapes player names everywhere', async () => {
    const view = makeView({ players: [player(1), player(2, { name: '<img src=x onerror=alert(1)>' }), player(3), player(4)] });
    const app = await rejoin(view);
    await flush();
    expect(app.querySelector('img[src="x"]')).toBeNull();
    expect(app.textContent).toContain('<img src=x onerror=alert(1)>');
  });

  it('reveals every role and offers a rematch when the game is over', async () => {
    const roles: Role[] = ['villager', 'mafia', 'doctor', 'detective', 'villager'];
    const view = makeView({
      phase: 'over', round: 2, version: 9, winner: 'town',
      me: { seat: 1, name: 'Asha', host: true, role: 'villager', alive: true },
      players: NAMES.map((_, i) => player(i + 1, { role: roles[i], alive: i !== 1 })),
      log: [{ round: 2, kind: 'lynch', seat: 2, role: 'mafia' }, { round: 2, kind: 'win', seat: null, role: 'town' }],
    });
    const app = await rejoin(view);
    await flush();
    expect(app.querySelector('.winner h3')?.textContent).toBe('The town wins');
    expect(app.querySelector('.winner p')?.textContent).toBe('You won.');
    expect(app.querySelectorAll('.reveal-all li').length).toBe(5);
    expect(app.querySelector('[data-action="rematch"]')).not.toBeNull();
  });

  it('hands the room to another player after an inline confirm', async () => {
    const after = makeView({ version: 2, me: { seat: 1, name: 'Asha', host: false, role: null, alive: true },
      players: NAMES.map((_, i) => player(i + 1, { host: i === 2 })) });
    api.host.mockResolvedValue(after);
    const app = await rejoin(makeView());
    await flush();
    expect(app.querySelectorAll('[data-action="offer-host"]').length).toBe(4);
    click(app.querySelector('[data-action="offer-host"][data-seat="3"]')!);
    expect(api.host).not.toHaveBeenCalled();
    expect(app.querySelector('[data-action="cancel-transfer"]')).not.toBeNull();
    click(app.querySelector('[data-action="cancel-transfer"]')!);
    expect(app.querySelector('[data-action="transfer"]')).toBeNull();
    click(app.querySelector('[data-action="offer-host"][data-seat="3"]')!);
    click(app.querySelector('[data-action="transfer"][data-seat="3"]')!);
    await flush();
    expect(api.host).toHaveBeenCalledWith(TOK, 'transfer', { seat: 3 });
    expect(app.querySelector('[data-action="offer-host"], [data-action="kick"], [data-action="start"]')).toBeNull();
    expect(app.querySelector('#toast')?.textContent).toMatch(/Chen is now the host/);
  });

  it('stops narration and clears an unfinished host transfer when leaving', async () => {
    api.leave.mockResolvedValue(undefined);
    const app = await rejoin(makeView());
    await flush();
    click(app.querySelector('[data-action="offer-host"][data-seat="3"]')!);
    expect(app.querySelector('[data-action="transfer"][data-seat="3"]')).not.toBeNull();
    click(app.querySelector('[data-action="leave"]')!);
    expect(api.leave).not.toHaveBeenCalled();
    click(app.querySelector('[data-action="confirm-leave"]')!);
    await flush();
    expect(narrator.stopVoice).toHaveBeenCalledOnce();
    expect(app.querySelector('#entry')).not.toBeNull();

    api.create.mockResolvedValue({ code: 'FGHJK', token: TOK });
    api.state.mockResolvedValue(makeView({ code: 'FGHJK' }));
    app.querySelector<HTMLInputElement>('#name')!.value = 'Asha';
    app.querySelector('#entry')!.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    await flush();
    expect(app.querySelector('[data-action="transfer"]')).toBeNull();
  });

  it('keeps a moderator from handing over the room mid-game', async () => {
    const view = makeView({
      phase: 'night', round: 1, moderated: true, deadline: Date.now() + 45000,
      me: { seat: 1, name: 'Asha', host: true, role: 'moderator', alive: true },
      players: NAMES.map((_, i) => player(i + 1, { role: i === 0 ? 'moderator' : 'villager' })),
      log: [{ round: 1, kind: 'start', seat: null, role: null }],
    });
    const app = await rejoin(view);
    await flush();
    expect(app.querySelector('[data-action="offer-host"]')).toBeNull();
  });

  it('draws the timer at its true width from the first paint', async () => {
    const app = await rejoin(makeView({
      phase: 'day', round: 1, version: 4, deadline: Date.now() + 9000, settings: { day: 60, night: 45, vote: 60, reveal: true },
      me: { seat: 2, name: 'Bilal', host: false, role: 'villager', alive: true },
      log: [{ round: 1, kind: 'quiet', seat: null, role: null }],
    }));
    await flush();
    const bar = app.querySelector<HTMLElement>('#timer-bar')!;
    const scale = Number(/scaleX\(([\d.]+)\)/.exec(bar.style.transform)![1]);
    expect(scale).toBeGreaterThan(0.1);
    expect(scale).toBeLessThan(0.2);
    expect(app.querySelector('.clock')!.classList.contains('urgent')).toBe(true);
  });

  it('drops a stale seat and returns home when the room is gone', async () => {
    history.replaceState(null, '', '/mafia/?room=ABCDE');
    const { ApiError } = await import('../mafia/src/api');
    api.state.mockRejectedValue(new ApiError('not_in_room'));
    const app = await load(() => localStorage.setItem('mafia.v1', JSON.stringify({ name: 'Asha', rooms: { ABCDE: TOK } })));
    await flush();
    expect(app.querySelector('#entry')).not.toBeNull();
    expect(JSON.parse(localStorage.getItem('mafia.v1')!).rooms).toEqual({});
  });

  it('hides an avatar picker behind your own lobby initial', async () => {
    const lobby = makeView({ me: { seat: 1, name: 'Asha', avatar: null, host: true, role: null, alive: true }, players: NAMES.map((_, i) => player(i + 1, { avatar: null })) });
    const app = await rejoin(lobby);
    await flush();
    const mine = app.querySelectorAll('.person')[0];
    expect(app.querySelectorAll('[data-action="avatar-menu"]').length).toBe(1);
    expect(mine.querySelector('.av')?.textContent).toBe('A');
    expect(app.querySelector('.av-menu')).toBeNull();

    click(app.querySelector('[data-action="avatar-menu"]'));
    expect(app.querySelectorAll('.av-opt').length).toBe(25);
    expect(app.querySelector('.av-opt[aria-pressed="true"]')?.getAttribute('data-value')).toBe('0');
    expect(app.querySelector('.av-caption strong')?.textContent).toBe('Your initial');
    app.querySelector('.av-opt[data-value="1"]')?.dispatchEvent(new Event('pointerover', { bubbles: true }));
    expect(app.querySelector('.av-caption strong')?.textContent).toBe('Crimson Don');
    expect(app.querySelector('.av-caption small')?.textContent).toMatch(/favors/i);
    expect(app.querySelector('.av-menu')?.classList.contains('fresh')).toBe(true);
    api.state.mockResolvedValue({ ...lobby, version: 3 });
    window.dispatchEvent(new Event('online'));
    await flush();
    expect(app.querySelector('.av-menu')?.classList.contains('fresh')).toBe(false);
    expect(app.querySelectorAll('.av-opt').length).toBe(25);
    const play = vi.spyOn(HTMLMediaElement.prototype, 'play').mockResolvedValue(undefined);
    const pause = vi.spyOn(HTMLMediaElement.prototype, 'pause').mockImplementation(() => {});
    screen(app).dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    expect(app.querySelector('.av-menu')).toBeNull();

    click(app.querySelector('[data-action="avatar-menu"]'));
    document.body.click();
    expect(app.querySelector('.av-menu')).toBeNull();

    const fox = makeView({ ...lobby, version: 4, me: { ...lobby.me, avatar: 1 }, players: lobby.players.map((p) => (p.seat === 1 ? { ...p, avatar: 1 } : p)) });
    api.avatar.mockResolvedValue(fox);
    click(app.querySelector('[data-action="avatar-menu"]'));
    click(app.querySelector('.av-opt[data-value="1"]'));
    await flush();
    expect(api.avatar).toHaveBeenCalledWith(TOK, 1);
    expect(window.arcadeTrack).toHaveBeenCalledWith('avatar_select', 'cast-v2', 1);
    expect(app.querySelector('.av-menu')).toBeNull();
    expect(app.querySelectorAll('.person')[0].querySelector('.av.custom .avatar-art')).not.toBeNull();
    expect(app.querySelectorAll('.person')[0].querySelector('.av.custom')?.textContent).not.toContain('🦊');
    expect(JSON.parse(localStorage.getItem('mafia.v1')!).avatar).toBe(1);
    play.mockRestore();
    pause.mockRestore();
  });

  it('carries a saved avatar into the next room and skips the picker on old servers', async () => {
    history.replaceState(null, '', '/mafia/?room=ABCDE');
    const lobby = makeView({ me: { seat: 1, name: 'Asha', avatar: null, host: true, role: null, alive: true } });
    api.state.mockResolvedValue(lobby);
    api.avatar.mockResolvedValue(lobby);
    await load(() => localStorage.setItem('mafia.v1', JSON.stringify({ name: 'Asha', avatar: 5, rooms: { ABCDE: TOK } })));
    await flush();
    expect(api.avatar).toHaveBeenCalledWith(TOK, 5);

    api.avatar.mockReset();
    const app = await rejoin(makeView());
    await flush();
    expect(api.avatar).not.toHaveBeenCalled();
    expect(app.querySelector('[data-action="avatar-menu"]')).toBeNull();
  });

  it('counts avatar use at game start once, not on every state poll', async () => {
    const play = vi.spyOn(HTMLMediaElement.prototype, 'play').mockResolvedValue(undefined);
    const pause = vi.spyOn(HTMLMediaElement.prototype, 'pause').mockImplementation(() => {});
    const lobby = makeView();
    const app = await rejoin(lobby);
    await flush();
    const night = makeView({
      version: 2, phase: 'night', round: 1,
      me: { ...lobby.me, avatar: 19, role: 'villager' },
    });
    api.host.mockResolvedValue(night);
    api.state.mockResolvedValue(night);
    click(app.querySelector('[data-action="start"]'));
    await flush();
    await vi.advanceTimersByTimeAsync(2500);
    const calls = vi.mocked(window.arcadeTrack!).mock.calls;
    expect(calls.filter(([e]) => e === 'game_start')).toHaveLength(1);
    expect(calls.filter(([e]) => e === 'avatar_use')).toEqual([['avatar_use', 'cast-v2', 19]]);
    expect(JSON.stringify(calls)).not.toMatch(/Asha|ABCDE|villager|11111111/);
    play.mockRestore();
    pause.mockRestore();
  });

  describe('room navigation and sharing', () => {
    const OTHER = 'aaaaaaaa-bbbb-cccc-dddd-eeeeeeeeeeee';
    const writeText = vi.fn();
    const nativeShare = vi.fn();
    const legacyCopy = vi.fn();
    const originalExecCommand = document.execCommand;
    const originalClipboard = Object.getOwnPropertyDescriptor(navigator, 'clipboard');
    const originalShare = Object.getOwnPropertyDescriptor(navigator, 'share');

    beforeEach(() => {
      writeText.mockReset().mockResolvedValue(undefined);
      nativeShare.mockReset().mockResolvedValue(undefined);
      legacyCopy.mockReset().mockReturnValue(false);
      Object.defineProperties(navigator, {
        clipboard: { value: { writeText }, configurable: true },
        share: { value: undefined, writable: true, configurable: true },
      });
      document.execCommand = legacyCopy;
    });
    afterEach(() => {
      document.execCommand = originalExecCommand;
      if (originalClipboard) Object.defineProperty(navigator, 'clipboard', originalClipboard);
      else Reflect.deleteProperty(navigator, 'clipboard');
      if (originalShare) Object.defineProperty(navigator, 'share', originalShare);
      else Reflect.deleteProperty(navigator, 'share');
    });

    for (const phase of ['lobby', 'night', 'day', 'vote', 'over'] as const) {
      it.each(['host', 'guest', 'eliminated', 'moderator'] as const)(`shares and copies in ${phase} as %s`, async (kind) => {
        const v = makeView({
          phase, round: 2, moderated: kind === 'moderator',
          me: { seat: 1, name: 'Asha', host: kind === 'host' || kind === 'moderator',
            role: kind === 'moderator' ? 'moderator' : 'villager', alive: kind !== 'eliminated' },
        });
        const app = await rejoin(v);
        await flush();
        click(app.querySelector('[data-action="copy-code"]')!);
        await flush();
        expect(writeText).toHaveBeenLastCalledWith('ABCDE');
        expect(app.querySelector('#toast')?.textContent).toBe('Room code copied');
        click(app.querySelector('[data-action="share"]')!);
        await flush();
        expect(writeText).toHaveBeenLastCalledWith(`${location.origin}/mafia/?room=ABCDE`);
        expect(app.querySelector('#toast')?.textContent).toBe('Invite link copied');
        expect(app.querySelector<HTMLAnchorElement>('#back')?.textContent).toMatch(/Mafia/);
      });
    }

    it('uses native sharing without exposing the seat token', async () => {
      navigator.share = nativeShare;
      const app = await rejoin(makeView({ phase: 'day', round: 2 }));
      await flush();
      click(app.querySelector('[data-action="share"]')!);
      await flush();
      expect(nativeShare).toHaveBeenCalledWith({
        title: 'Mafia — Tiny Arcade',
        text: 'Join my Mafia game on Tiny Arcade. Room code: ABCDE',
        url: `${location.origin}/mafia/?room=ABCDE`,
      });
      expect(writeText).not.toHaveBeenCalled();
      expect(JSON.stringify(nativeShare.mock.calls)).not.toContain(TOK);
    });

    it('leaves the clipboard alone when native sharing is cancelled', async () => {
      navigator.share = nativeShare;
      nativeShare.mockRejectedValue(new DOMException('Cancelled', 'AbortError'));
      const app = await rejoin(makeView());
      await flush();
      click(app.querySelector('[data-action="share"]')!);
      await flush();
      expect(writeText).not.toHaveBeenCalled();
      expect(app.querySelector('#toast')?.textContent).toBe('');
    });

    it('falls back after a share failure and a denied clipboard permission', async () => {
      navigator.share = nativeShare;
      nativeShare.mockRejectedValue(new DOMException('Denied', 'NotAllowedError'));
      writeText.mockRejectedValue(new Error('Denied'));
      legacyCopy.mockReturnValue(true);
      const app = await rejoin(makeView());
      await flush();
      click(app.querySelector('[data-action="share"]')!);
      await flush();
      expect(legacyCopy).toHaveBeenCalledWith('copy');
      expect(app.querySelector('#toast')?.textContent).toBe('Invite link copied');
      expect(document.querySelector('textarea')).toBeNull();
    });

    it('reports failed copying honestly and leaves the room code visible', async () => {
      writeText.mockRejectedValue(new Error('Denied'));
      const app = await rejoin(makeView({ phase: 'day' }));
      await flush();
      click(app.querySelector('[data-action="copy-code"]')!);
      await flush();
      expect(app.querySelector('#toast')?.textContent).toMatch(/couldn't copy.*ABCDE/i);
      expect(app.querySelector('.room-tools')?.textContent).toContain('ABCDE');
    });

    it('shows saved rooms on home without automatically entering one', async () => {
      api.state.mockResolvedValue(makeView());
      const app = await load(() => localStorage.setItem('mafia.v1', JSON.stringify({
        name: 'Asha', rooms: { ABCDE: TOK, FGHJK: OTHER },
      })));
      await flush();
      expect(api.state).not.toHaveBeenCalled();
      expect(app.querySelector('#entry')).not.toBeNull();
      expect([...app.querySelectorAll<HTMLElement>('[data-action="rejoin"]')].map((el) => el.dataset.code))
        .toEqual(['FGHJK', 'ABCDE']);
      expect(app.innerHTML).not.toContain(TOK);
      expect(app.innerHTML).not.toContain(OTHER);
    });

    it('keeps legacy-origin home reloads from redirecting away from saved seats', async () => {
      vi.stubGlobal('location', {
        hostname: 'games.vanshul.com', origin: 'https://games.vanshul.com',
        pathname: '/mafia/', search: '?room=ABCDE',
      });
      const replace = vi.spyOn(history, 'replaceState');
      try {
        const app = await rejoin(makeView());
        await flush();
        expect(app.querySelector('#back')?.getAttribute('href')).toBe('/mafia/?room=');
        click(app.querySelector('[data-action="share"]')!);
        await flush();
        expect(writeText).toHaveBeenLastCalledWith('https://mafia.vanshul.com/?room=ABCDE');
        app.querySelector<HTMLAnchorElement>('#back')!.click();
        expect(replace).toHaveBeenLastCalledWith(null, '', '/mafia/?room=');
        expect(app.querySelector('[data-action="rejoin"][data-code="ABCDE"]')).not.toBeNull();
      } finally {
        replace.mockRestore();
        vi.unstubAllGlobals();
      }
    });

    it('preserves the entered room code and name when switching home tabs', async () => {
      const app = await load();
      click(app.querySelector('[data-tab="join"]')!);
      app.querySelector<HTMLInputElement>('#code')!.value = 'FGHJK';
      app.querySelector<HTMLInputElement>('#name')!.value = 'Riya';
      click(app.querySelector('[data-tab="host"]')!);
      click(app.querySelector('[data-tab="join"]')!);
      expect(app.querySelector<HTMLInputElement>('#code')?.value).toBe('FGHJK');
      expect(app.querySelector<HTMLInputElement>('#name')?.value).toBe('Riya');
    });

    it('does not replace a pending rejoin with a home form when the page is hidden', async () => {
      api.state.mockReturnValue(new Promise(() => {}));
      history.replaceState(null, '', '/mafia/?room=ABCDE');
      const app = await load(() => localStorage.setItem('mafia.v1', JSON.stringify({ name: 'Asha', rooms: { ABCDE: TOK } })));
      const visibility = vi.spyOn(document, 'visibilityState', 'get').mockReturnValue('hidden');
      try {
        document.dispatchEvent(new Event('visibilitychange'));
        expect(app.querySelector('.loading-screen')).not.toBeNull();
        expect(app.querySelector('#entry')).toBeNull();
        app.querySelector<HTMLAnchorElement>('#back')!.click();
        expect(app.querySelector('#entry')).not.toBeNull();
      } finally {
        visibility.mockRestore();
      }
    });

    it('goes home without losing the seat, clears private UI and rejoins without a new join', async () => {
      const v = night('mafia');
      const app = await rejoin(v);
      await flush();
      expect(app.querySelector('#reveal')?.hasAttribute('hidden')).toBe(false);
      click(app.querySelector('#reveal-ok')!);
      click(app.querySelector('[data-action="toggle-role"]')!);
      app.querySelector<HTMLAnchorElement>('#back')!.click();
      await flush();
      expect(api.leave).not.toHaveBeenCalled();
      expect(narrator.stopVoice).toHaveBeenCalled();
      expect(realtime.close).toHaveBeenCalled();
      expect(location.search).toBe('');
      expect(app.querySelector('#entry')).not.toBeNull();
      expect(app.querySelector('#reveal')?.hasAttribute('hidden')).toBe(true);
      expect(app.querySelector('#reveal')?.textContent).toBe('');
      expect(JSON.parse(localStorage.getItem('mafia.v1')!).rooms.ABCDE).toBe(TOK);
      const before = api.state.mock.calls.length;
      await vi.advanceTimersByTimeAsync(15000);
      expect(api.state).toHaveBeenCalledTimes(before);

      api.state.mockResolvedValue({ ...v, phase: 'day', version: 4 });
      click(app.querySelector('[data-action="rejoin"][data-code="ABCDE"]')!);
      await flush();
      expect(api.state).toHaveBeenLastCalledWith(TOK);
      expect(api.join).not.toHaveBeenCalled();
      expect(location.search).toBe('?room=ABCDE');
      expect(app.querySelector('.role-card')?.classList.contains('open')).toBe(false);
      expect(document.body.dataset.phase).toBe('day');
    });

    it('removes only a closed recent room and does not discard seats on network errors', async () => {
      const { ApiError } = await import('../mafia/src/api');
      const app = await load(() => localStorage.setItem('mafia.v1', JSON.stringify({
        name: 'Asha', rooms: { ABCDE: TOK, FGHJK: OTHER },
      })));
      api.state.mockRejectedValue(new ApiError('not_in_room'));
      click(app.querySelector('[data-action="rejoin"][data-code="ABCDE"]')!);
      await flush();
      expect(app.querySelector('[data-action="rejoin"][data-code="ABCDE"]')).toBeNull();
      expect(JSON.parse(localStorage.getItem('mafia.v1')!).rooms).toEqual({ FGHJK: OTHER });

      api.state.mockRejectedValue(new Error('Offline'));
      click(app.querySelector('[data-action="rejoin"][data-code="FGHJK"]')!);
      await flush();
      expect(app.querySelector('#connection')?.hasAttribute('hidden')).toBe(false);
      app.querySelector<HTMLAnchorElement>('#back')!.click();
      expect(app.querySelector('[data-action="rejoin"][data-code="FGHJK"]')).not.toBeNull();
    });

    it('does not restore a room from a late action response after going home', async () => {
      let finish!: (value: View) => void;
      api.host.mockReturnValue(new Promise<View>((resolve) => { finish = resolve; }));
      const app = await rejoin(makeView());
      await flush();
      click(app.querySelector('[data-action="start"]')!);
      await flush();
      app.querySelector<HTMLAnchorElement>('#back')!.click();
      finish(night('mafia'));
      await flush();
      expect(app.querySelector('#entry')).not.toBeNull();
      expect(app.querySelector('#reveal')?.hasAttribute('hidden')).toBe(true);
      expect(location.search).toBe('');
    });

    it('keeps a newly created seat in recent rooms if the player switches rooms before creation finishes', async () => {
      let finish!: (value: { code: string; token: string }) => void;
      api.create.mockReturnValue(new Promise((resolve) => { finish = resolve; }));
      api.state.mockResolvedValue(makeView());
      const app = await load(() => localStorage.setItem('mafia.v1', JSON.stringify({
        name: 'Asha', rooms: { ABCDE: TOK },
      })));
      app.querySelector('#entry')!.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
      await flush();
      click(app.querySelector('[data-action="rejoin"][data-code="ABCDE"]')!);
      await flush();
      finish({ code: 'FGHJK', token: OTHER });
      await flush();
      expect(location.search).toBe('?room=ABCDE');
      expect(app.querySelector('.code-tiles')?.textContent).toBe('ABCDE');
      app.querySelector<HTMLAnchorElement>('#back')!.click();
      expect(app.querySelectorAll('[data-action="rejoin"]')).toHaveLength(2);
      expect(JSON.parse(localStorage.getItem('mafia.v1')!).rooms.FGHJK).toBe(OTHER);
    });

    it('starts a new room fetch immediately and ignores an old fetch even when rejoining the same seat', async () => {
      const app = await rejoin(makeView());
      await flush();
      let finish!: (value: View) => void;
      api.state.mockReturnValueOnce(new Promise<View>((resolve) => { finish = resolve; }));
      await vi.advanceTimersByTimeAsync(2500);
      app.querySelector<HTMLAnchorElement>('#back')!.click();
      api.state.mockResolvedValue(makeView({ phase: 'day', round: 2, version: 5 }));
      click(app.querySelector('[data-action="rejoin"][data-code="ABCDE"]')!);
      await flush();
      expect(document.body.dataset.phase).toBe('day');
      finish(makeView({ phase: 'over', version: 99 }));
      await flush();
      expect(document.body.dataset.phase).toBe('day');
    });

    it('drops queued commands and ignores late errors after navigating to another room', async () => {
      const { ApiError } = await import('../mafia/src/api');
      let fail!: (reason: Error) => void;
      api.host.mockReturnValue(new Promise((_, reject) => { fail = reject; }));
      const app = await rejoin(makeView());
      await flush();
      click(app.querySelector('[data-action="day"][data-value="60"]')!);
      click(app.querySelector('[data-action="day"][data-value="120"]')!);
      await flush();
      app.querySelector<HTMLAnchorElement>('#back')!.click();
      api.create.mockResolvedValue({ code: 'FGHJK', token: OTHER });
      api.state.mockResolvedValue(makeView({ code: 'FGHJK' }));
      app.querySelector('#entry')!.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
      await flush();
      expect(location.search).toBe('?room=FGHJK');
      fail(new ApiError('not_in_room'));
      await flush();
      expect(api.host).toHaveBeenCalledTimes(1);
      expect(location.search).toBe('?room=FGHJK');
      expect(app.querySelector('.code-tiles')?.textContent).toBe('FGHJK');
      expect(JSON.parse(localStorage.getItem('mafia.v1')!).rooms).toEqual({ ABCDE: TOK, FGHJK: OTHER });
    });

    it('closes late subscriptions and ignores their sync events after rejoining', async () => {
      const oldClose = vi.fn();
      let finish!: (value: { ping(): void; close(): void; connected: boolean }) => void;
      realtime.live.mockReturnValueOnce(new Promise((resolve) => { finish = resolve; }));
      const app = await rejoin(makeView());
      await flush();
      const oldSync = realtime.live.mock.calls[0][1];
      app.querySelector<HTMLAnchorElement>('#back')!.click();
      click(app.querySelector('[data-action="rejoin"]')!);
      await flush();
      finish({ ping() {}, close: oldClose, connected: true });
      await flush();
      expect(oldClose).toHaveBeenCalledOnce();
      const before = api.state.mock.calls.length;
      oldSync();
      await flush();
      expect(api.state).toHaveBeenCalledTimes(before);
    });

    it('allows cancelling permanent departure without losing the saved seat', async () => {
      const app = await rejoin(makeView());
      await flush();
      click(app.querySelector('[data-action="leave"]')!);
      click(app.querySelector('[data-action="cancel-leave"]')!);
      expect(api.leave).not.toHaveBeenCalled();
      expect(app.querySelector('[data-action="confirm-leave"]')).toBeNull();
      expect(JSON.parse(localStorage.getItem('mafia.v1')!).rooms.ABCDE).toBe(TOK);
    });
  });
});
