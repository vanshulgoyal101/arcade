// Narration for each phase change. The script is shown on screen (and read
// aloud by a human moderator); the app narrator plays matching pre-rendered
// neural-voice clips that never contain player names.
import type { LogEntry, Player, View } from './api';

export const ROLE_INFO = {
  mafia: { name: 'Mafia', team: 'mafia', blurb: 'Pick a victim each night with your partners. Blend in by day.', short: 'Strikes at night' },
  doctor: { name: 'Doctor', team: 'town', blurb: 'Protect one player each night, even yourself. Never the same one twice in a row.', short: 'Saves a life' },
  detective: { name: 'Detective', team: 'town', blurb: 'Check one player each night to learn if they are Mafia.', short: 'Finds the truth' },
  villager: { name: 'Villager', team: 'town', blurb: 'No night power. Find the Mafia and vote them out.', short: 'Votes them out' },
  moderator: { name: 'Moderator', team: 'none', blurb: 'You run the game and see every role. Read the script aloud.', short: 'Runs the game' },
} as const;

export const last = <T>(items: T[]): T | undefined => items[items.length - 1];

const nameOf = (players: Player[], seat: number | null) => players.find((p) => p.seat === seat)?.name ?? 'Someone';
const article = (role: string) => (/^mafia$/i.test(role) ? '' : /^[aeiou]/i.test(role) ? 'an ' : 'a ');

export function eventLine(entry: LogEntry, players: Player[]): string {
  const name = nameOf(players, entry.seat);
  const role = entry.role && entry.role in ROLE_INFO ? ROLE_INFO[entry.role as keyof typeof ROLE_INFO].name : null;
  switch (entry.kind) {
    case 'start': return 'The game began.';
    case 'death': return role ? `${name} was killed in the night. They were ${article(role)}${role}.` : `${name} was killed in the night.`;
    case 'saved': return 'The Mafia struck, but the Doctor saved their target.';
    case 'quiet': return 'A quiet night. Nobody was attacked.';
    case 'lynch': return role ? `The town voted out ${name}. They were ${article(role)}${role}.` : `The town voted out ${name}.`;
    case 'novote': return 'The town could not agree. Nobody was voted out.';
    case 'win': return entry.role === 'town' ? 'The town wins. Every Mafia member is gone.' : 'The Mafia wins. They now control the town.';
  }
}

/** The script for the phase the room has just entered. */
export function phaseScript(view: View): string {
  const roundLog = view.log.filter((l) => l.round === view.round || (view.phase === 'night' && l.round === view.round - 1));
  switch (view.phase) {
    case 'night': {
      const verdict = last(roundLog.filter((l) => l.kind === 'lynch' || l.kind === 'novote'));
      const lead = verdict && view.round > 1 ? `${eventLine(verdict, view.players)} ` : '';
      return `${lead}Night ${view.round} falls. Everyone, close your eyes. Mafia, choose your target. Doctor, choose someone to protect. Detective, choose someone to investigate.`;
    }
    case 'day': {
      const night = last(view.log.filter((l) => l.round === view.round && ['death', 'saved', 'quiet'].includes(l.kind)));
      return `Morning comes. ${night ? eventLine(night, view.players) : ''} Discuss who you suspect.`.replace(/\s+/g, ' ');
    }
    case 'vote': return 'Time to vote. Pick who you think is Mafia, or skip.';
    case 'over': {
      const verdict = last(view.log.filter((l) => l.kind === 'lynch' || l.kind === 'death'));
      const win = view.log.find((l) => l.kind === 'win');
      const lead = verdict && verdict.round === view.round ? `${eventLine(verdict, view.players)} ` : '';
      return `${lead}${win ? eventLine(win, view.players) : ''}`.trim();
    }
    default: return '';
  }
}

/** Pre-rendered narrator clips in /mafia/voice (see scripts/mafia-voice.py). */
export const CLIPS = [
  'night-first', 'night', 'morning-death', 'morning-saved', 'morning-quiet', 'discuss', 'vote',
  'lynch', 'novote', 'role-mafia', 'role-doctor', 'role-detective', 'role-villager', 'town-wins', 'mafia-wins',
] as const;
export type Clip = (typeof CLIPS)[number];

const roleClip = (role: string | null): Clip[] =>
  role && ['mafia', 'doctor', 'detective', 'villager'].includes(role) ? [`role-${role}` as Clip] : [];

/** What the narrator says on entering the room's current phase. Names stay on screen, never in audio. */
export function phaseClips(view: View): Clip[] {
  const verdictOf = (round: number) => last(view.log.filter((l) => l.round === round && (l.kind === 'lynch' || l.kind === 'novote')));
  const verdictClips = (entry: LogEntry | undefined): Clip[] =>
    !entry ? [] : entry.kind === 'novote' ? ['novote'] : ['lynch', ...roleClip(entry.role)];
  switch (view.phase) {
    case 'night':
      return view.round <= 1 ? ['night-first'] : [...verdictClips(verdictOf(view.round - 1)), 'night'];
    case 'day': {
      const night = last(view.log.filter((l) => l.round === view.round && ['death', 'saved', 'quiet'].includes(l.kind)));
      const morning: Clip[] = !night ? [] : night.kind === 'death' ? ['morning-death', ...roleClip(night.role)]
        : night.kind === 'saved' ? ['morning-saved'] : ['morning-quiet'];
      return [...morning, 'discuss'];
    }
    case 'vote': return ['vote'];
    case 'over': {
      const final = last(view.log.filter((l) => l.round === view.round && ['death', 'lynch'].includes(l.kind)));
      const lead: Clip[] = !final ? [] : final.kind === 'lynch' ? ['lynch', ...roleClip(final.role)] : ['morning-death', ...roleClip(final.role)];
      return [...lead, view.winner === 'mafia' ? 'mafia-wins' : 'town-wins'];
    }
    default: return [];
  }
}

const VOICE_KEY = 'mafia.voice';

/** Spoken narration is on by default, except where a human moderator reads the script. */
export function voiceEnabled(moderated = false): boolean {
  let saved: string | null = null;
  try { saved = localStorage.getItem(VOICE_KEY); } catch { /* ignore */ }
  return saved ? saved === 'on' : !moderated;
}

export function setVoiceEnabled(on: boolean): void {
  try { localStorage.setItem(VOICE_KEY, on ? 'on' : 'off'); } catch { /* ignore */ }
  if (!on) stopVoice();
}

export function canSpeak(): boolean {
  return typeof Audio !== 'undefined';
}

const clipUrl = (clip: Clip) => `/mafia/voice/${clip}.m4a`;
let player: HTMLAudioElement | null = null;
let queue: Clip[] = [];
let unlocked = false;
let generation = 0;
let gapTimer: ReturnType<typeof setTimeout> | undefined;

function audio(): HTMLAudioElement {
  if (!player) {
    player = new Audio();
    player.preload = 'auto';
    player.addEventListener('ended', () => {
      const gen = generation;
      clearTimeout(gapTimer);
      gapTimer = setTimeout(() => { if (gen === generation) playNext(); }, 220);
    });
    player.addEventListener('error', () => playNext());
  }
  return player;
}

function playNext(): void {
  const next = queue.shift();
  if (!next) return;
  const el = audio();
  el.muted = false;
  el.src = clipUrl(next);
  const gen = generation;
  el.play()?.catch?.(() => { if (gen === generation) queue = []; });
}

/**
 * Mobile browsers only let a page start audio from a tap. The first tap anywhere
 * plays a muted clip on the shared element, which unlocks it for later phases.
 */
export function unlockVoice(): void {
  if (unlocked || !canSpeak()) return;
  unlocked = true;
  const el = audio();
  if (!el.paused) return;
  el.muted = true;
  el.src = clipUrl('role-mafia');
  el.play()?.then?.(() => { if (el.muted) { el.pause(); el.muted = false; } }, () => { unlocked = false; el.muted = false; });
}

/** Warms the HTTP cache so the first narration starts instantly. */
export function preloadVoice(): void {
  if (!canSpeak()) return;
  for (const clip of CLIPS) {
    try { void fetch(clipUrl(clip), { priority: 'low' } as RequestInit).catch(() => {}); } catch { /* ignore */ }
  }
}

export function stopVoice(): void {
  generation++;
  clearTimeout(gapTimer);
  queue = [];
  if (player) { player.pause(); player.removeAttribute('src'); }
}

export function speak(clips: Clip[], moderated = false): void {
  if (!clips.length || !canSpeak() || !voiceEnabled(moderated)) return;
  stopVoice();
  queue = [...clips];
  playNext();
}
