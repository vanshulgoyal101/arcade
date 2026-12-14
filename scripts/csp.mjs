#!/usr/bin/env node
// Keeps a strict Content-Security-Policy <meta> on every served page. Inline
// scripts are allowed by SHA-256 hash (no 'unsafe-inline'), so after editing
// any inline <script> re-run:
//
//   node scripts/csp.mjs           # rewrite policies in place
//   node scripts/csp.mjs --check   # fail if any page's policy is stale
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
export const GAMES = ['2048', 'chromatic', 'digit-span', 'echo', 'flash', 'flashmath', 'hue-hunt', 'interval', 'mafia', 'sprint', 'where', 'word', 'wordle'];
export const SUPABASE_HOST = 'tmngedsmgcgbkbkmsnsw.supabase.co';

export const PAGES = [
  'index.html', 'stats/index.html', 'privacy/index.html', '404.html',
  ...GAMES.flatMap((game) => [`${game}/template.html`, `${game}/index.html`]),
];

const SCRIPT = /<script(\s[^>]*)?>([\s\S]*?)<\/script>/gi;
const META = /<meta http-equiv="Content-Security-Policy" content="[^"]*"\s*\/?>/i;

export function inlineScriptHashes(html) {
  const hashes = [];
  for (const [, attrs = '', body] of html.matchAll(SCRIPT)) {
    if (/\ssrc\s*=/i.test(attrs)) continue;
    const type = /\stype\s*=\s*["']?([^"'\s>]+)/i.exec(attrs)?.[1]?.toLowerCase();
    if (type && type !== 'module' && type !== 'text/javascript') continue;
    hashes.push(`'sha256-${createHash('sha256').update(body, 'utf8').digest('base64')}'`);
  }
  return [...new Set(hashes)];
}

export function policyFor(html, page) {
  return [
    "default-src 'self'",
    ['script-src', "'self'", ...inlineScriptHashes(html)].join(' '),
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data: blob: https://*.googleusercontent.com https://flagcdn.com",
    `connect-src 'self' https://${SUPABASE_HOST} wss://${SUPABASE_HOST}`,
    "font-src 'self'",
    "media-src 'self' data: blob:",
    "worker-src 'self'",
    "manifest-src 'self'",
    "frame-src 'none'",
    "object-src 'none'",
    "form-action 'self'",
    // The 404 page rewrites its <base> to a file: URL when opened locally.
    ...(page === '404.html' ? [] : ["base-uri 'self'"]),
  ].join('; ');
}

export function applyPolicy(html, page) {
  const meta = `<meta http-equiv="Content-Security-Policy" content="${policyFor(html, page)}" />`;
  if (META.test(html)) return html.replace(META, meta);
  const charset = /<meta charset="[^"]*"\s*\/?>/i.exec(html);
  if (!charset) throw new Error(`${page}: no <meta charset> to anchor the CSP after`);
  const at = charset.index + charset[0].length;
  return `${html.slice(0, at)}\n  ${meta}${html.slice(at)}`;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const check = process.argv.includes('--check');
  const stale = [];
  for (const page of PAGES) {
    const file = `${root}${page}`;
    if (!existsSync(file)) continue;
    const html = readFileSync(file, 'utf8');
    const next = applyPolicy(html, page);
    if (next === html) continue;
    if (check) stale.push(page);
    else { writeFileSync(file, next); console.log(`CSP updated: ${page}`); }
  }
  if (stale.length) {
    console.error(`Stale CSP (run node scripts/csp.mjs): ${stale.join(', ')}`);
    process.exitCode = 1;
  }
}
