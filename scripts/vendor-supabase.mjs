#!/usr/bin/env node
// Bundles the lockfile-pinned @supabase/supabase-js into one same-origin ES
// module so pages never execute third-party CDN code with access to the
// player's session token. Re-run after bumping the devDependency:
//
//   node scripts/vendor-supabase.mjs
import { build } from 'esbuild';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const { version } = JSON.parse(readFileSync(new URL('../node_modules/@supabase/supabase-js/package.json', import.meta.url), 'utf8'));
const outfile = `${root}assets/vendor/supabase.js`;

await build({
  stdin: { contents: "export { createClient } from '@supabase/supabase-js';", resolveDir: root, loader: 'js' },
  bundle: true,
  format: 'esm',
  platform: 'browser',
  target: 'es2020',
  minify: true,
  legalComments: 'inline',
  banner: { js: `/*! @supabase/supabase-js ${version} (MIT) — vendored by scripts/vendor-supabase.mjs */` },
  outfile,
});
console.log(`Vendored @supabase/supabase-js ${version} -> assets/vendor/supabase.js`);
