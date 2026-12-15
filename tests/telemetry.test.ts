import { afterEach, expect, it, vi } from 'vitest';
import { beginRun, completeRun, resetRunTracking } from '../shared/telemetry';

afterEach(() => { delete window.arcadeTrack; resetRunTracking(); });
it('counts one start and finish per run and does not invent a finish after a reset', () => {
  window.arcadeTrack = vi.fn();
  beginRun();
  beginRun();
  completeRun();
  completeRun();
  beginRun();
  resetRunTracking();
  completeRun();
  expect(vi.mocked(window.arcadeTrack).mock.calls).toEqual([
    ['game_start', '', 0], ['game_complete', '', 0], ['game_start', '', 0],
  ]);
});
it('never blocks a game if analytics is unavailable', () => {
  expect(() => { beginRun(); completeRun(); }).not.toThrow();
});
