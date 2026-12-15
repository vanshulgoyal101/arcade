// @vitest-environment node
// Mafia's referee lives in Postgres. These tests run the real migration in
// PGlite as the anon role and prove the two things that matter: the rules play
// out correctly, and no player's view ever leaks another player's secret role.
import type { PGlite } from '@electric-sql/pglite';
import { readFileSync } from 'node:fs';
import { createTestDatabase } from '../scripts/db-test.mjs';
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it } from 'vitest';

type Player = { seat: number; name: string; avatar: number | null; host: boolean; alive: boolean; online: boolean; role: string | null };
type View = {
  code: string; phase: string; round: number; winner: string | null; moderated: boolean;
  me: { seat: number; role: string | null; alive: boolean; host: boolean; avatar: number | null };
  players: Player[];
  actions: { actor: number; kind: string; target: number | null }[];
  votes: { actor: number; target: number | null }[];
  checks: { round: number; seat: number; mafia: boolean }[];
  log: { round: number; kind: string; seat: number | null; role: string | null }[];
  settings: { day: number; night: number; vote: number; reveal: boolean };
};

const migration = readFileSync('supabase/migrations/20261214_mafia.sql', 'utf8');
let database: PGlite;

async function call<T>(sql: string, params: unknown[] = []): Promise<T> {
  const result = await database.query<{ value: T }>(`select ${sql} as value`, params);
  return result.rows[0].value;
}

async function fails(sql: string, params: unknown[], message: string): Promise<void> {
  await database.exec('savepoint attempt');
  await expect(database.query(`select ${sql}`, params)).rejects.toThrow(message);
  await database.exec('rollback to savepoint attempt');
}

const setCaller = (address: string) =>
  database.query("select set_config('request.headers', $1, false)", [JSON.stringify({ 'x-forwarded-for': address })]);

const state = (token: string) => call<View>('mafia_state($1)', [token]);
const act = (token: string, target: number | null) => call<View>('mafia_act($1, $2)', [token, target]);
const host = (token: string, command: string, arg: object = {}) =>
  call<View>('mafia_host($1, $2, $3)', [token, command, JSON.stringify(arg)]);

async function room(names: string[], moderated = false) {
  const created = await call<{ code: string; token: string }>('mafia_create($1, $2)', [names[0], moderated]);
  const tokens = [created.token];
  for (const name of names.slice(1)) {
    tokens.push((await call<{ token: string }>('mafia_join($1, $2)', [created.code.toLowerCase(), name])).token);
  }
  return { code: created.code, tokens };
}

async function started(names = ['Asha', 'Ben', 'Cy', 'Dev', 'Esha'], moderated = false) {
  const game = await room(names, moderated);
  await host(game.tokens[0], 'start');
  const views = await Promise.all(game.tokens.map(state));
  const bySeat = new Map(views.map((view, i) => [view.me.seat, { token: game.tokens[i], role: view.me.role! }]));
  const seatOf = (role: string) => [...bySeat].find(([, p]) => p.role === role)![0];
  const tokenOf = (role: string) => bySeat.get(seatOf(role))!.token;
  return { ...game, views, bySeat, seatOf, tokenOf };
}

beforeAll(async () => {
  database = await createTestDatabase();
  await database.exec(migration);
  await database.exec(migration);
  await database.exec('set role anon');
}, 30000);

beforeEach(async () => { await database.exec('begin'); });
afterEach(async () => { await database.exec('rollback'); });
afterAll(async () => { await database.close(); });

describe('mafia database', () => {
  it('keeps the tables and internal helpers out of reach of the public API', async () => {
    for (const table of ['mafia_rooms', 'mafia_players', 'mafia_actions', 'mafia_log', 'mafia_throttle']) {
      await fails(`* from public.${table}`, [], 'permission denied');
    }
    await fails('mafia_view(gen_random_uuid())', [], 'permission denied');
    await fails("mafia_step(gen_random_uuid())", [], 'permission denied');
    await fails("mafia_clean_name('x')", [], 'permission denied');
  });

  it('cleans names, rejects duplicates and unknown tokens', async () => {
    const created = await call<{ code: string }>('mafia_create($1, false)', ['  <b>Ri\u0007ya</b>   the   great and long  ']);
    expect(created.code).toMatch(/^[A-HJ-NP-Z]{5}$/);
    const { token } = await call<{ token: string }>('mafia_join($1, $2)', [created.code, 'Sam']);
    const view = await state(token);
    expect(view.players.map((p) => p.name)).toEqual(['bRiya/b the grea', 'Sam']);
    await fails('mafia_join($1, $2)', [created.code, 'SAM'], 'name_taken');
    await fails('mafia_join($1, $2)', [created.code, '   '], 'name_required');
    expect(await call('mafia_join($1, $2)', ['ZZZZZ', 'Kai'])).toEqual({ error: 'room_not_found' });
    await fails('mafia_state(gen_random_uuid())', [], 'not_in_room');
  });

  it('strips invisible characters before checking names', async () => {
    const created = await call<{ code: string; token: string }>('mafia_create($1, false)', ['A\u200Blex']);
    expect((await state(created.token)).me.name).toBe('Alex');
    await fails('mafia_join($1, $2)', [created.code, 'Alex'], 'name_taken');
  });

  it('rate limits room creation and wrong-code probing per caller', async () => {
    await setCaller('198.51.100.10');
    for (let i = 0; i < 12; i++) await call('mafia_create($1, false)', [`Host ${i}`]);
    await fails('mafia_create($1, false)', ['One too many'], 'busy');

    await setCaller('198.51.100.11');
    for (let i = 0; i < 20; i++) {
      expect(await call('mafia_join($1, $2)', ['ZZZZZ', `Guest ${i}`])).toEqual({ error: 'room_not_found' });
    }
    await fails('mafia_join($1, $2)', ['ZZZZZ', 'One too many'], 'slow_down');
  });

  it('keeps a kicked caller out without blocking the host connection', async () => {
    await setCaller('198.51.100.20');
    const created = await call<{ code: string; token: string }>('mafia_create($1, false)', ['Host']);
    await setCaller('198.51.100.21');
    const guest = await call<{ token: string }>('mafia_join($1, $2)', [created.code, 'Guest']);
    await setCaller('198.51.100.20');
    await host(created.token, 'kick', { seat: 2 });
    await fails('mafia_state($1)', [guest.token], 'not_in_room');
    await setCaller('198.51.100.21');
    await fails('mafia_join($1, $2)', [created.code, 'Guest again'], 'removed');
  });

  it('caps rooms at twelve players and requires four to start', async () => {
    const game = await room(['A1', 'A2', 'A3']);
    await fails('mafia_host($1, $2)', [game.tokens[0], 'start'], 'need_players');
    for (let i = 4; i <= 12; i++) await call('mafia_join($1, $2)', [game.code, `A${i}`]);
    await fails('mafia_join($1, $2)', [game.code, 'A13'], 'room_full');
  });

  it('only lets the host change settings, kick and start', async () => {
    const game = await room(['Asha', 'Ben', 'Cy', 'Dev', 'Esha']);
    await fails('mafia_host($1, $2)', [game.tokens[1], 'start'], 'host_only');
    const tuned = await host(game.tokens[0], 'settings', { day: 9999, night: 1, vote: 45, reveal: false });
    expect(tuned.settings).toEqual({ day: 600, night: 20, vote: 45, reveal: false, mafia: 0 });
    const kicked = await host(game.tokens[0], 'kick', { seat: 5 });
    expect(kicked.players).toHaveLength(4);
    await fails('mafia_state($1)', [game.tokens[4]], 'not_in_room');
  });

  it('deals one mafia, doctor and detective to five players and hides every other role', async () => {
    const game = await started();
    const roles = game.views.map((v) => v.me.role).sort();
    expect(roles).toEqual(['detective', 'doctor', 'mafia', 'villager', 'villager']);
    for (const view of game.views) {
      expect(view.phase).toBe('night');
      const visible = view.players.filter((p) => p.role !== null);
      expect(visible).toEqual([expect.objectContaining({ seat: view.me.seat, role: view.me.role })]);
      expect(view.actions).toEqual([]);
      expect(JSON.stringify(view)).not.toMatch(/token/);
    }
    await fails('mafia_join($1, $2)', [game.code, 'Late'], 'game_started');
  });

  it('lets the host choose more Mafia but never past a third of the table', async () => {
    const mafiaIn = async (names: string[], mafia: number) => {
      const game = await room(names);
      const tuned = await host(game.tokens[0], 'settings', { mafia });
      expect(tuned.settings.mafia).toBe(Math.min(4, Math.max(0, mafia)));
      await host(game.tokens[0], 'start');
      const views = await Promise.all(game.tokens.map(state));
      return views.filter((v) => v.me.role === 'mafia').length;
    };
    const table = (n: number) => Array.from({ length: n }, (_, i) => `P${i + 1}`);
    expect(await mafiaIn(table(4), 3)).toBe(1);
    expect(await mafiaIn(table(5), 2)).toBe(1);
    expect(await mafiaIn(table(6), 4)).toBe(2);
    expect(await mafiaIn(table(7), 3)).toBe(2);
    expect(await mafiaIn(table(9), 4)).toBe(3);
    expect(await mafiaIn(table(8), 1)).toBe(1);
    expect(await mafiaIn(table(12), 9)).toBe(4);
    expect(await mafiaIn(table(12), 0)).toBe(3);
  });

  it('shows mafia their partners and nobody else', async () => {
    const game = await started(['P1', 'P2', 'P3', 'P4', 'P5', 'P6', 'P7']);
    const mafia = game.views.filter((v) => v.me.role === 'mafia');
    expect(mafia).toHaveLength(2);
    for (const view of mafia) {
      expect(view.players.filter((p) => p.role === 'mafia').map((p) => p.seat).sort())
        .toEqual(mafia.map((m) => m.me.seat).sort());
      expect(view.players.filter((p) => p.role && p.role !== 'mafia')).toEqual([]);
    }
  });

  it('validates night targets', async () => {
    const game = await started(['P1', 'P2', 'P3', 'P4', 'P5', 'P6', 'P7']);
    const mafiaSeats = game.views.filter((v) => v.me.role === 'mafia').map((v) => v.me.seat);
    await fails('mafia_act($1, $2)', [game.tokenOf('mafia'), mafiaSeats[1]], 'bad_target');
    await fails('mafia_act($1, $2)', [game.tokenOf('detective'), game.seatOf('detective')], 'bad_target');
    await fails('mafia_act($1, $2)', [game.tokenOf('villager'), game.seatOf('doctor')], 'cannot_act');
    await fails('mafia_act($1, $2)', [game.tokenOf('doctor'), 99], 'bad_target');
    await fails('mafia_act($1, $2)', [game.tokenOf('doctor'), null], 'cannot_act');
  });

  it('plays a full game: kill, save, investigation, vote and a town win', async () => {
    const game = await started();
    const [mafia, doctor, detective] = ['mafia', 'doctor', 'detective'].map(game.seatOf);
    const villagers = [...game.bySeat].filter(([, p]) => p.role === 'villager').map(([seat]) => seat);

    await act(game.tokenOf('mafia'), villagers[0]);
    const mid = await state(game.tokenOf('detective'));
    expect(mid.actions).toEqual([]);
    const pending = await act(game.tokenOf('detective'), mafia);
    // The detective cannot read the answer while the night is still open.
    expect(pending.phase).toBe('night');
    expect(pending.checks).toEqual([]);
    expect(pending.actions).toEqual([{ actor: detective, kind: 'check', target: mafia }]);

    // The doctor is the last to act, which settles the night at once.
    const day = await act(game.tokenOf('doctor'), detective);
    expect(day.phase).toBe('day');
    expect(day.log.at(-1)).toEqual({ round: 1, kind: 'death', seat: villagers[0], role: 'villager' });
    const detectiveDay = await state(game.tokenOf('detective'));
    expect(detectiveDay.checks).toEqual([{ round: 1, seat: mafia, mafia: true }]);
    expect((await state(game.tokenOf('villager'))).checks).toEqual([]);
    await fails('mafia_act($1, $2)', [game.bySeat.get(villagers[0])!.token, mafia], 'cannot_act');

    const guest = [...game.bySeat].find(([seat, p]) => p.token !== game.tokens[0] && seat !== villagers[0])![1].token;
    await fails('mafia_host($1, $2)', [guest, 'advance'], 'host_only');
    const vote = await host(game.tokens[0], 'advance');
    expect(vote.phase).toBe('vote');
    await act(game.tokenOf('doctor'), mafia);
    await act(game.tokenOf('detective'), mafia);
    const tally = await act(game.tokenOf('mafia'), detective);
    expect(tally.votes).toHaveLength(3);
    const over = await act(game.bySeat.get(villagers[1])!.token, null);
    expect(over.phase).toBe('over');
    expect(over.winner).toBe('town');
    expect(over.round).toBe(1);
    expect(over.players.every((p) => p.role)).toBe(true);
    expect(over.log.slice(-2)).toEqual([
      { round: 1, kind: 'lynch', seat: mafia, role: 'mafia' },
      { round: 1, kind: 'win', seat: null, role: 'town' },
    ]);

    const lobby = await host(game.tokens[0], 'rematch');
    expect(lobby.phase).toBe('lobby');
    expect(lobby.players.every((p) => p.alive && p.role === null)).toBe(true);
    expect(lobby.log).toEqual([]);
  });

  it('lets the doctor save the target but not the same person twice in a row', async () => {
    const game = await started();
    const target = game.seatOf('detective');
    await act(game.tokenOf('detective'), game.seatOf('doctor'));
    await act(game.tokenOf('mafia'), target);
    const day = await act(game.tokenOf('doctor'), target);
    expect(day.phase).toBe('day');
    expect(day.log.at(-1)).toEqual({ round: 1, kind: 'saved', seat: null, role: null });
    expect(day.players.every((p) => p.alive)).toBe(true);

    await host(game.tokens[0], 'advance');
    for (const [, p] of game.bySeat) await act(p.token, null);
    const night = await state(game.tokens[0]);
    expect(night).toMatchObject({ phase: 'night', round: 2 });
    expect(night.log.at(-1)).toMatchObject({ kind: 'novote' });
    await fails('mafia_act($1, $2)', [game.tokenOf('doctor'), target], 'same_save');
  });

  it('treats a tied or out-skipped vote as no elimination', async () => {
    const game = await started();
    await database.exec('reset role');
    await database.exec("update public.mafia_rooms set phase = 'vote'");
    await database.exec('set role anon');
    const seats = [...game.bySeat.keys()];
    await act(game.bySeat.get(seats[0])!.token, seats[1]);
    await act(game.bySeat.get(seats[1])!.token, seats[0]);
    await act(game.bySeat.get(seats[2])!.token, null);
    await act(game.bySeat.get(seats[3])!.token, null);
    const result = await act(game.bySeat.get(seats[4])!.token, seats[0]);
    // seats[0] has two votes but two players skipped, so the town holds back.
    expect(result.log.at(-1)).toMatchObject({ kind: 'novote' });
    expect(result.players.every((p) => p.alive)).toBe(true);
  });

  it('drops an action aimed at a phase that has already closed', async () => {
    const game = await started();
    const doctor = game.tokenOf('doctor');
    const target = game.seatOf('villager');
    // The room is at night 1; a vote click from the screen of "vote 0" arrives late.
    await fails('mafia_act($1, $2, $3, $4)', [doctor, target, 'vote', 0], 'phase_closed');
    expect((await state(doctor)).actions).toEqual([]);
    const onTime = await call<View>('mafia_act($1, $2, $3, $4)', [doctor, target, 'night', 1]);
    expect(onTime.actions).toMatchObject([{ kind: 'save', target }]);
  });

  it('hands mafia the win at parity and hides roles of the dead when reveal is off', async () => {
    const game = await room(['Asha', 'Ben', 'Cy', 'Dev']);
    await host(game.tokens[0], 'settings', { reveal: false });
    await host(game.tokens[0], 'start');
    const views = await Promise.all(game.tokens.map(state));
    const token = (role: string) => game.tokens[views.findIndex((v) => v.me.role === role)];
    const seat = (role: string) => views.find((v) => v.me.role === role)!.me.seat;
    await act(token('mafia'), seat('villager'));
    await act(token('detective'), seat('mafia'));
    const day = await act(token('doctor'), seat('doctor'));
    expect(day.log.at(-1)).toEqual({ round: 1, kind: 'death', seat: seat('villager'), role: null });
    expect(day.players.find((p) => p.seat === seat('villager'))!.role).toBeNull();

    await host(game.tokens[0], 'advance');
    for (const role of ['mafia', 'doctor', 'detective']) await act(token(role), null);
    await act(token('mafia'), seat('doctor'));
    await act(token('doctor'), seat('detective'));
    const over = await act(token('detective'), seat('doctor'));
    expect(over).toMatchObject({ phase: 'over', winner: 'mafia' });
    expect(over.log.find((l) => l.kind === 'death')!.role).toBe('villager');
  });

  it('advances expired phases when anyone refreshes', async () => {
    const game = await started();
    const expire = async () => {
      await database.exec('reset role');
      await database.exec("update public.mafia_rooms set deadline = now() - interval '1 second'");
      await database.exec('set role anon');
    };
    await expire();
    const day = await state(game.tokens[2]);
    expect(day.phase).toBe('day');
    expect(day.log.at(-1)).toMatchObject({ kind: 'quiet' });
    await expire();
    expect((await state(game.tokens[3])).phase).toBe('vote');
    await expire();
    // A late vote is not counted; the caller just gets the settled state back.
    const late = await act(game.tokens[0], game.views[1].me.seat);
    expect(late).toMatchObject({ phase: 'night', round: 2, votes: [] });
  });

  it('gives a moderating host every role and the power to move phases on', async () => {
    const game = await room(['Mod', 'Ben', 'Cy', 'Dev'], true);
    await fails('mafia_host($1, $2)', [game.tokens[0], 'start'], 'need_players');
    await call('mafia_join($1, $2)', [game.code, 'Esha']);
    await call('mafia_join($1, $2)', [game.code, 'Fay']);
    const view = await host(game.tokens[0], 'start');
    expect(view.me.role).toBe('moderator');
    expect(view.players.filter((p) => p.role && p.role !== 'moderator')).toHaveLength(5);
    await fails('mafia_act($1, $2)', [game.tokens[0], 2], 'cannot_act');
    const player = await state(game.tokens[1]);
    expect(player.players.find((p) => p.seat === 1)!.role).toBe('moderator');
    expect((await host(game.tokens[0], 'advance', { phase: 'night', round: 1 })).phase).toBe('day');
    // A late "end the night" tap must not cut the discussion that has just begun.
    await fails('mafia_host($1, $2, $3)', [game.tokens[0], 'advance', '{"phase": "night", "round": 1}'], 'phase_closed');
    await fails('mafia_host($1, $2, $3)', [game.tokens[0], 'advance', '{"phase": "day", "round": 2}'], 'phase_closed');
    expect((await host(game.tokens[0], 'advance')).phase).toBe('vote');
  });

  it('lets the host hand the room to another player', async () => {
    const game = await room(['Asha', 'Ben', 'Cy', 'Dev', 'Esha']);
    const hostCall = 'mafia_host($1, $2, $3)';
    await fails(hostCall, [game.tokens[0], 'transfer', '{"seat": 1}'], 'bad_target');
    await fails(hostCall, [game.tokens[0], 'transfer', '{"seat": 9}'], 'bad_target');
    await fails(hostCall, [game.tokens[0], 'transfer', '{}'], 'bad_target');
    await fails(hostCall, [game.tokens[1], 'transfer', '{"seat": 3}'], 'host_only');
    const before = await state(game.tokens[0]);
    const view = await host(game.tokens[0], 'transfer', { seat: 2 });
    expect(view.me.host).toBe(false);
    expect(view.version).toBeGreaterThan(before.version);
    expect(view.players.filter((p) => p.host).map((p) => p.seat)).toEqual([2]);
    await fails('mafia_host($1, $2)', [game.tokens[0], 'start'], 'host_only');
    // Unmoderated rooms can change hands mid-game.
    expect((await host(game.tokens[1], 'start')).phase).toBe('night');
    expect((await host(game.tokens[1], 'transfer', { seat: 3 })).me.host).toBe(false);
    expect((await state(game.tokens[2])).me.host).toBe(true);
  });

  it('only lets a moderator hand over the room between games', async () => {
    const game = await room(['Mod', 'Ben', 'Cy', 'Dev', 'Esha'], true);
    await host(game.tokens[0], 'start');
    await fails('mafia_host($1, $2, $3)', [game.tokens[0], 'transfer', '{"seat": 2}'], 'game_running');
    await database.exec('reset role');
    await database.query(`update public.mafia_rooms set phase = 'over', winner = 'town', deadline = null where code = $1`, [game.code]);
    await database.exec('set role anon');
    await host(game.tokens[0], 'transfer', { seat: 2 });
    const next = await host(game.tokens[1], 'rematch');
    expect(next.phase).toBe('lobby');
    const started = await host(game.tokens[1], 'start');
    expect(started.me.role).toBe('moderator');
    expect(started.players.filter((p) => p.role === 'moderator').map((p) => p.seat)).toEqual([2]);
  });

  it('passes the host on when they leave the lobby and closes empty rooms', async () => {
    const game = await room(['Asha', 'Ben'], true);
    await call('mafia_leave($1)', [game.tokens[0]]);
    const view = await state(game.tokens[1]);
    expect(view.me.host).toBe(true);
    expect(view.moderated).toBe(false);
    await call('mafia_leave($1)', [game.tokens[1]]);
    await database.exec('reset role');
    expect((await database.query('select count(*)::int n from public.mafia_rooms')).rows[0]).toEqual({ n: 0 });
    await database.exec('set role anon');
  });

  it('removes rooms that have been idle for twelve hours', async () => {
    const game = await room(['Asha', 'Ben']);
    await database.exec('reset role');
    await database.query("update public.mafia_rooms set updated_at = now() - interval '13 hours' where code = $1", [game.code]);
    await database.exec('set role anon');
    await call('mafia_create($1, false)', ['Next']);
    await fails('mafia_state($1)', [game.tokens[1]], 'not_in_room');
  });

  it('removes abandoned lobbies after one hour but keeps active games', async () => {
    const lobby = await room(['Lobby host', 'Lobby guest']);
    const active = await started(['Asha', 'Ben', 'Cy', 'Dev', 'Esha']);
    await database.exec('reset role');
    await database.query(
      "update public.mafia_rooms set updated_at = now() - interval '2 hours' where code in ($1, $2)",
      [lobby.code, active.code],
    );
    await database.exec('set role anon');
    await call('mafia_create($1, false)', ['Next']);
    await fails('mafia_state($1)', [lobby.tokens[1]], 'not_in_room');
    expect((await state(active.tokens[1])).phase).toBe('night');
  });

  it('lets each player pick their own avatar and shows it to everyone', async () => {
    const game = await room(['Asha', 'Ben', 'Cy', 'Dev']);
    expect((await state(game.tokens[1])).me.avatar).toBeNull();
    expect((await call<View>('mafia_avatar($1, $2)', [game.tokens[2], 24])).me.avatar).toBe(24);
    await call('mafia_avatar($1, null)', [game.tokens[2]]);
    const mine = await call<View>('mafia_avatar($1, $2)', [game.tokens[1], 7]);
    expect(mine.me.avatar).toBe(7);
    const other = await state(game.tokens[0]);
    expect(other.players.map((p) => p.avatar)).toEqual([null, 7, null, null]);
    await fails('mafia_avatar($1, $2)', [game.tokens[1], 0], 'bad_avatar');
    await fails('mafia_avatar($1, $2)', [game.tokens[1], 25], 'bad_avatar');
    await fails('mafia_avatar(gen_random_uuid(), 3)', [], 'not_in_room');
    await host(game.tokens[0], 'start');
    expect((await call<View>('mafia_avatar($1, null)', [game.tokens[1]])).me.avatar).toBeNull();
  });
});
