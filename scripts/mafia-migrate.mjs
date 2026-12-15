#!/usr/bin/env node
// Validates the Mafia migration in PGlite (applied twice, so it must be
// idempotent) and, with --apply, runs it against the live project and checks
// that the game tables stayed private.
//
//   node scripts/mafia-migrate.mjs           # validate only
//   node scripts/mafia-migrate.mjs --apply   # validate, then apply (needs SUPABASE_TOKEN in .env)
import { readFileSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { createTestDatabase } from './db-test.mjs';

const project = 'tmngedsmgcgbkbkmsnsw';
const migrationFile = new URL('../supabase/migrations/20261214_mafia.sql', import.meta.url);
const TABLES = ['mafia_rooms', 'mafia_players', 'mafia_actions', 'mafia_log', 'mafia_throttle'];

export const PRIVACY_CHECK = `select
  (select bool_or(has_table_privilege(role_name, 'public.' || table_name, 'SELECT,INSERT,UPDATE,DELETE,TRUNCATE,REFERENCES,TRIGGER'))
    from unnest(array['anon','authenticated']) role_name
    cross join unnest(array[${TABLES.map((t) => `'${t}'`).join(',')}]) table_name) table_access,
  (select bool_and(relrowsecurity) from pg_class where oid = any(array[${TABLES.map((t) => `'public.${t}'::regclass`).join(',')}])) rls_enabled,
  has_function_privilege('anon', 'public.mafia_view(uuid)', 'execute') view_exposed,
  has_function_privilege('anon', 'public.mafia_step(uuid)', 'execute') step_exposed,
  has_function_privilege('anon', 'public.mafia_caller()', 'execute') caller_exposed,
  has_function_privilege('anon', 'public.mafia_state(uuid)', 'execute') state_callable`;

function assertPrivate(row) {
  if (row.table_access || !row.rls_enabled || row.view_exposed || row.step_exposed || row.caller_exposed || !row.state_callable) {
    throw new Error(`Mafia privilege checks failed: ${JSON.stringify(row)}`);
  }
}

async function main() {
  const apply = process.argv.includes('--apply');
  const sql = readFileSync(migrationFile, 'utf8');
  const database = await createTestDatabase();
  try {
    await database.exec(sql);
    await database.exec(sql);
    assertPrivate((await database.query(PRIVACY_CHECK)).rows[0]);
  } finally {
    await database.close();
  }
  console.log('Mafia migration validated (including repeat application)');
  if (!apply) return;

  process.loadEnvFile(fileURLToPath(new URL('../.env', import.meta.url)));
  const token = process.env.SUPABASE_TOKEN;
  if (!token) throw new Error('SUPABASE_TOKEN is required for --apply');
  const query = async (text) => {
    const response = await fetch(`https://api.supabase.com/v1/projects/${project}/database/query`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ query: text }),
      signal: AbortSignal.timeout(45000),
    });
    if (!response.ok) throw new Error(`Database request failed: HTTP ${response.status} ${await response.text()}`);
    return response.json();
  };
  await query(sql);
  const [checks] = await query(PRIVACY_CHECK);
  console.log(JSON.stringify({ project, checks }));
  assertPrivate(checks);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main().catch((error) => { console.error(error.message); process.exitCode = 1; });
}
