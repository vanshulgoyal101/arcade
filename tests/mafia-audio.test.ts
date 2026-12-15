// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

class FakeAudio {
  static instance: FakeAudio;
  static playImpl = () => new Promise<void>(() => {});
  paused = true;
  muted = false;
  preload = '';
  src = '';
  play = vi.fn<() => Promise<void>>(() => FakeAudio.playImpl());
  pause = vi.fn(() => { this.paused = true; });
  private listeners = new Map<string, () => void>();

  constructor() {
    FakeAudio.instance = this;
  }

  addEventListener(name: string, handler: () => void) {
    this.listeners.set(name, handler);
  }

  removeAttribute(name: string) {
    if (name === 'src') this.src = '';
  }

  emit(name: string) {
    this.listeners.get(name)?.();
  }
}

describe('mafia audio queue', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.resetModules();
    localStorage.clear();
    FakeAudio.playImpl = () => new Promise<void>(() => {});
    globalThis.Audio = FakeAudio as unknown as typeof Audio;
  });
  afterEach(() => vi.useRealTimers());

  it('does not let an old ended callback advance replacement narration', async () => {
    const { speak } = await import('../mafia/src/narrator');
    speak(['night']);
    FakeAudio.instance.emit('ended');
    speak(['vote', 'night']);
    vi.advanceTimersByTime(220);
    expect(FakeAudio.instance.play).toHaveBeenCalledTimes(2);
  });

  it('does not let a rejected old play clear a replacement queue', async () => {
    const pending: Array<{ reject: (error: Error) => void }> = [];
    FakeAudio.playImpl = () => new Promise<void>((_, reject) => pending.push({ reject }));
    const { speak } = await import('../mafia/src/narrator');
    speak(['night']);
    speak(['vote', 'night']);
    pending[0].reject(new Error('superseded'));
    await Promise.resolve();
    FakeAudio.instance.emit('ended');
    vi.advanceTimersByTime(220);
    expect(FakeAudio.instance.play).toHaveBeenCalledTimes(3);
  });
});
