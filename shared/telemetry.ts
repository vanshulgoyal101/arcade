type ProductEvent =
  | 'game_start' | 'game_complete' | 'room_create_attempt' | 'room_created'
  | 'room_join_attempt' | 'room_joined' | 'room_left' | 'avatar_picker'
  | 'avatar_select' | 'avatar_use' | 'phase' | 'setting' | 'connection'
  | 'host_action' | 'game_setting' | 'interaction' | 'error';

declare global {
  interface Window {
    arcadeTrack?: (event: string, detail?: string, value?: number) => void;
  }
}

/** Only explicit, low-cardinality fields. Never pass player input or game state. */
export function track(event: ProductEvent, detail = '', value = 0): void {
  window.arcadeTrack?.(event, detail, value);
}

let active = false;
export function beginRun(): void {
  if (active) return;
  active = true;
  track('game_start');
}
export function completeRun(): void {
  if (!active) return;
  active = false;
  track('game_complete');
}
export function resetRunTracking(): void {
  active = false;
}
