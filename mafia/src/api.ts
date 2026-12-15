// Thin client for the Mafia referee in Postgres (supabase/migrations/20261214_mafia.sql).
// Players are guests: no Supabase session is created or touched. Each seat is
// identified by the private token the server hands out on create/join, kept in
// this browser's localStorage so a refresh or a locked phone can rejoin.

const SUPABASE_URL = 'https://tmngedsmgcgbkbkmsnsw.supabase.co';
const SUPABASE_KEY = 'sb_publishable_qFZySs9l19_7bISrvmLHIw_vwt-DUdx';
const SUPABASE_SDK = '/assets/vendor/supabase.js';

export type Role = 'mafia' | 'doctor' | 'detective' | 'villager' | 'moderator';
export type Phase = 'lobby' | 'night' | 'day' | 'vote' | 'over';

export interface Player {
  seat: number;
  name: string;
  /** Picked avatar (1-15), or null/absent to show the name's initial. */
  avatar?: number | null;
  host: boolean;
  alive: boolean;
  online: boolean;
  role: Role | null;
}

export interface LogEntry {
  round: number;
  kind: 'start' | 'death' | 'saved' | 'quiet' | 'lynch' | 'novote' | 'win';
  seat: number | null;
  role: string | null;
}

export interface View {
  code: string;
  channel: string;
  phase: Phase;
  round: number;
  version: number;
  moderated: boolean;
  settings: { day: number; night: number; vote: number; reveal: boolean; mafia?: number };
  winner: 'town' | 'mafia' | null;
  now: number;
  deadline: number | null;
  me: { seat: number; name: string; avatar?: number | null; host: boolean; role: Role | null; alive: boolean };
  players: Player[];
  actions: { actor: number; kind: 'kill' | 'save' | 'check'; target: number | null }[];
  votes: { actor: number; target: number | null }[];
  checks: { round: number; seat: number; mafia: boolean }[];
  log: LogEntry[];
}

const MESSAGES: Record<string, string> = {
  phase_closed: 'Too late — that phase had already ended.',
  name_required: 'Enter a name first.',
  name_taken: 'Someone in this room already has that name.',
  room_not_found: 'No room with that code. Check it and try again.',
  slow_down: 'Too many wrong codes. Wait a few minutes and try again.',
  removed: 'The host removed you from this room.',
  game_started: 'That game has already started.',
  room_full: 'That room is full (12 players).',
  need_players: 'You need at least 4 players to start.',
  busy: 'Too many games are being created right now. Try again in a minute.',
  not_in_room: 'You are no longer in this room.',
  host_only: 'Only the host can do that.',
  same_save: 'You cannot protect the same person two nights in a row.',
  bad_target: 'You cannot pick that player.',
  cannot_act: 'You cannot act right now.',
  cannot_advance: 'This phase cannot be skipped.',
  game_running: 'Wait for the game to finish first.',
  bad_avatar: 'That avatar is not available.',
};

export class ApiError extends Error {
  constructor(readonly code: string) {
    super(MESSAGES[code] ?? 'Connection problem. Check your internet and try again.');
  }
}

/* eslint-disable @typescript-eslint/no-explicit-any */
let clientPromise: Promise<any> | null = null;

function client(): Promise<any> {
  clientPromise ??= import(/* @vite-ignore */ SUPABASE_SDK)
    .then((mod: any) => mod.createClient(SUPABASE_URL, SUPABASE_KEY, {
      auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false, storageKey: 'mafia-guest' },
    }))
    .catch((error: unknown) => { clientPromise = null; throw error; });
  return clientPromise;
}

/** Starts loading the SDK ahead of time, so the first create/join tap doesn't pay for the cold import(). */
export function warm(): void {
  void client().catch(() => { /* a real action will surface the error */ });
}

async function rpc<T>(fn: string, args: Record<string, unknown>): Promise<T> {
  let result: { data: T; error: { message?: string } | null };
  try {
    result = await (await client()).rpc(fn, args);
  } catch {
    throw new ApiError('network');
  }
  if (result.error) {
    const code = Object.keys(MESSAGES).find((key) => result.error?.message?.includes(key)) ?? 'network';
    throw new ApiError(code);
  }
  return result.data;
}

export const api = {
  create: (name: string, moderated: boolean) =>
    rpc<{ code: string; token: string }>('mafia_create', { p_name: name, p_moderated: moderated }),
  join: async (code: string, name: string) => {
    const joined = await rpc<{ code: string; token: string } | { error: string }>('mafia_join', { p_code: code, p_name: name });
    if ('error' in joined) throw new ApiError(joined.error);
    return joined;
  },
  state: (token: string) => rpc<View>('mafia_state', { p_token: token }),
  act: (token: string, target: number | null, phase: Phase, round: number) =>
    rpc<View>('mafia_act', { p_token: token, p_target: target, p_phase: phase, p_round: round }),
  host: (token: string, command: 'settings' | 'kick' | 'start' | 'rematch' | 'advance' | 'transfer', arg: object = {}) =>
    rpc<View>('mafia_host', { p_token: token, p_command: command, p_arg: arg }),
  leave: (token: string) => rpc<null>('mafia_leave', { p_token: token }),
  avatar: (token: string, avatar: number | null) => rpc<View>('mafia_avatar', { p_token: token, p_avatar: avatar }),
};

export interface Live {
  ping(): void;
  close(): void;
  readonly connected: boolean;
}

/**
 * Joins the room's broadcast channel. Messages carry no game data — only "the
 * room changed, refetch your own view" — so a stranger who guessed the channel
 * would learn nothing. Falls back silently: polling keeps the game going.
 */
export async function live(channel: string, onSync: () => void): Promise<Live> {
  let connected = false;
  let closed = false;
  let topic: any = null;
  try {
    const sb = await client();
    topic = sb.channel(`mafia-${channel}`, { config: { broadcast: { self: false } } });
    topic.on('broadcast', { event: 'sync' }, () => onSync());
    topic.subscribe((status: string) => {
      connected = status === 'SUBSCRIBED';
      if (connected) onSync();
    });
  } catch { /* polling covers it */ }
  return {
    get connected() { return connected && !closed; },
    ping() {
      if (connected && !closed) topic?.send({ type: 'broadcast', event: 'sync', payload: {} }).catch?.(() => {});
    },
    close() {
      closed = true;
      connected = false;
      if (topic) client().then((sb) => sb.removeChannel(topic)).catch(() => {});
    },
  };
}
