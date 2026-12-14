import { describe, it, expect } from 'vitest';
import { existsSync, statSync } from 'node:fs';
import { CLIPS, phaseClips } from '../mafia/src/narrator';
import type { View, LogEntry } from '../mafia/src/api';

const view = (phase: View['phase'], round: number, log: LogEntry[], winner: View['winner'] = null) =>
  ({ phase, round, log, winner, players: [] }) as unknown as View;
const entry = (round: number, kind: LogEntry['kind'], role: string | null = null): LogEntry => ({ round, kind, seat: 2, role });

describe('mafia narrator voice', () => {
  it('ships a small audio file for every clip', () => {
    for (const clip of CLIPS) {
      const file = `mafia/voice/${clip}.m4a`;
      expect(existsSync(file), file).toBe(true);
      expect(statSync(file).size).toBeGreaterThan(2000);
      expect(statSync(file).size).toBeLessThan(150_000);
    }
  });

  it('narrates each phase with the clips that match the log', () => {
    expect(phaseClips(view('night', 1, [entry(1, 'start')]))).toEqual(['night-first']);
    expect(phaseClips(view('day', 1, [entry(1, 'death', 'doctor')]))).toEqual(['morning-death', 'role-doctor', 'discuss']);
    expect(phaseClips(view('day', 1, [entry(1, 'death')]))).toEqual(['morning-death', 'discuss']);
    expect(phaseClips(view('day', 2, [entry(1, 'death'), entry(2, 'saved')]))).toEqual(['morning-saved', 'discuss']);
    expect(phaseClips(view('day', 1, [entry(1, 'quiet')]))).toEqual(['morning-quiet', 'discuss']);
    expect(phaseClips(view('vote', 1, []))).toEqual(['vote']);
    expect(phaseClips(view('night', 2, [entry(1, 'lynch', 'villager')]))).toEqual(['lynch', 'role-villager', 'night']);
    expect(phaseClips(view('night', 3, [entry(2, 'novote')]))).toEqual(['novote', 'night']);
    expect(phaseClips(view('over', 2, [entry(2, 'lynch', 'mafia'), entry(2, 'win', 'town')], 'town'))).toEqual(['lynch', 'role-mafia', 'town-wins']);
    expect(phaseClips(view('over', 3, [entry(3, 'death', null), entry(3, 'win', 'mafia')], 'mafia'))).toEqual(['morning-death', 'mafia-wins']);
    expect(phaseClips(view('lobby', 0, []))).toEqual([]);
  });
});
