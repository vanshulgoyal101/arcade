import { readdirSync, existsSync } from 'node:fs';

/**
 * Multiplayer party games. They keep no scores, so they are deliberately absent
 * from the score registries (assets/games.js, shared/cloud.ts, assets/auth.js,
 * arcade_valid_game) and from the hub's ten-card grid.
 */
export const PARTY_GAMES = ['mafia'];

/** Folders that are built score games (have src/main.ts and are not party games). */
export function scoreGameDirs(root = process.cwd() + '/'): string[] {
  return readdirSync(root, { withFileTypes: true })
    .filter((d) => d.isDirectory() && existsSync(`${root}${d.name}/src/main.ts`) && !PARTY_GAMES.includes(d.name))
    .map((d) => d.name)
    .sort();
}
