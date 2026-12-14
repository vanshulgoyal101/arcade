// Narration for each phase change. The same lines are spoken by the browser's
// built-in voice (when the player leaves the narrator on) and shown on screen,
// and a human moderator reads them aloud from their script card.
import type { LogEntry, Player, View } from './api';

export const ROLE_INFO = {
  mafia: { name: 'Mafia', team: 'mafia', blurb: 'Each night, pick someone to eliminate with your partners. By day, blend in.' },
  doctor: { name: 'Doctor', team: 'town', blurb: 'Each night, protect one player (you can pick yourself). Not the same person two nights running.' },
  detective: { name: 'Detective', team: 'town', blurb: 'Each night, investigate one player to learn whether they are Mafia.' },
  villager: { name: 'Villager', team: 'town', blurb: 'No night power. Listen closely, find the Mafia and vote them out.' },
  moderator: { name: 'Moderator', team: 'none', blurb: 'You run the game. You see every role; read the script aloud and move phases on.' },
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

const VOICE_KEY = 'mafia.voice';

/** Spoken narration is on by default, except where a human moderator reads the script. */
export function voiceEnabled(moderated = false): boolean {
  let saved: string | null = null;
  try { saved = localStorage.getItem(VOICE_KEY); } catch { /* ignore */ }
  return saved ? saved === 'on' : !moderated;
}

export function setVoiceEnabled(on: boolean): void {
  try { localStorage.setItem(VOICE_KEY, on ? 'on' : 'off'); } catch { /* ignore */ }
  if (!on && canSpeak()) speechSynthesis.cancel();
}

export function canSpeak(): boolean {
  return typeof speechSynthesis !== 'undefined' && typeof SpeechSynthesisUtterance !== 'undefined';
}

export function speak(line: string, moderated = false): void {
  if (!line || !canSpeak() || !voiceEnabled(moderated)) return;
  try {
    speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(line);
    utterance.rate = 0.95;
    utterance.pitch = 0.9;
    const voices = speechSynthesis.getVoices();
    const english = voices.find((v) => /^en(-|_)(GB|US|IN)/i.test(v.lang) && /natural|premium|enhanced|google/i.test(v.name))
      ?? voices.find((v) => /^en/i.test(v.lang));
    if (english) utterance.voice = english;
    speechSynthesis.speak(utterance);
  } catch { /* narration is optional */ }
}
