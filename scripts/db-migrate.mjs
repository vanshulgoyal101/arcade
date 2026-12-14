import { readFileSync, writeFileSync, mkdirSync, mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createHash } from 'node:crypto';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { createTestDatabase } from './db-test.mjs';

const project = 'tmngedsmgcgbkbkmsnsw';
const migrationFile = new URL('../supabase/migrations/20260916_security.sql', import.meta.url);
const privilegeFile = new URL('../supabase/migrations/20260923_privileges.sql', import.meta.url);
const signatures = ['arcade_safe_avatar(text)', 'arcade_valid_game(text)', 'arcade_scores_guard()', 'arcade_profiles_guard()', 'restore_my_score(text)', 'arcade_leaderboard(text[],integer)', 'arcade_events_guard()'];

export async function tablePermissions(database) {
  return (await database.query(`select role_name, table_name, permission,
    has_table_privilege(role_name, 'public.' || table_name, permission) allowed
    from unnest(array['anon','authenticated']) role_name
    cross join unnest(array['arcade_scores','arcade_profiles','arcade_events']) table_name
    cross join unnest(array['SELECT','INSERT','UPDATE','DELETE','TRUNCATE','REFERENCES','TRIGGER']) permission
    order by role_name, table_name, permission`)).rows;
}

export async function securityMigration(database) {
  const definitions = [];
  for (const signature of signatures) {
    const result = await database.query('select pg_get_functiondef($1::regprocedure) definition', [`public.${signature}`]);
    definitions.push(result.rows[0].definition + ';');
  }
  return `begin;
set local lock_timeout = '5s';
set local statement_timeout = '30s';
lock table public.arcade_scores, public.arcade_profiles, public.arcade_events in share row exclusive mode;
${definitions.join('\n')}
do $$ begin
  if exists (select 1 from public.arcade_scores where not public.arcade_valid_game(game)) then
    raise exception 'unsupported stored score games require manual review';
  end if;
end $$;
update public.arcade_profiles set avatar = public.arcade_safe_avatar(avatar)
  where avatar is distinct from public.arcade_safe_avatar(avatar);
update public.arcade_scores set avatar_url = public.arcade_safe_avatar(avatar_url)
  where avatar_url is distinct from public.arcade_safe_avatar(avatar_url);
drop trigger if exists arcade_profiles_guard on public.arcade_profiles;
create trigger arcade_profiles_guard before insert or update on public.arcade_profiles for each row execute function public.arcade_profiles_guard();
drop policy if exists arcade_profiles_read on public.arcade_profiles;
create policy arcade_profiles_read on public.arcade_profiles for select using (auth.uid() = user_id);
revoke execute on function public.restore_my_scores() from public, anon;
revoke execute on function public.restore_my_score(text) from public, anon;
revoke execute on function public.submit_score(text, integer, jsonb) from public, anon;
revoke execute on function public.arcade_stats(integer) from public, anon;
grant execute on function public.restore_my_scores(), public.restore_my_score(text), public.submit_score(text, integer, jsonb), public.arcade_stats(integer) to authenticated;
alter table public.arcade_events alter column id set generated always;
drop trigger if exists arcade_events_guard on public.arcade_events;
create trigger arcade_events_guard before insert on public.arcade_events for each row execute function public.arcade_events_guard();
commit;
`;
}

async function main() {
  const mode = process.argv[2] ?? '--check';
  if (!['--check', '--write', '--apply'].includes(mode)) throw new Error('Use --check, --write, or --apply');
  const database = await createTestDatabase();
  let sql;
  try {
    sql = await securityMigration(database);
    const canonicalPermissions = await tablePermissions(database);
    await database.exec(sql);
    await database.exec(sql);
    const privileges = readFileSync(privilegeFile, 'utf8');
    await database.exec('grant all on arcade_scores, arcade_profiles, arcade_events to anon, authenticated');
    await database.exec(privileges);
    await database.exec(privileges);
    if (JSON.stringify(await tablePermissions(database)) !== JSON.stringify(canonicalPermissions)) {
      throw new Error('Migrated table grants differ from the canonical schema');
    }
  } finally {
    await database.close();
  }
  if (mode === '--write') {
    mkdirSync(new URL('.', migrationFile), { recursive: true });
    writeFileSync(migrationFile, sql);
  } else if (readFileSync(migrationFile, 'utf8') !== sql) {
    throw new Error('Migration differs from the tested canonical schema; regenerate and review it');
  }
  sql += '\n' + readFileSync(privilegeFile, 'utf8');
  const digest = createHash('sha256').update(sql).digest('hex');
  console.log(`Migration validated (including repeat application): ${digest}`);
  if (mode !== '--apply') return;

  process.loadEnvFile(fileURLToPath(new URL('../.env', import.meta.url)));
  const token = process.env.SUPABASE_TOKEN;
  if (!token) throw new Error('SUPABASE_TOKEN is required for explicit --apply');
  const query = async (sql) => {
    const response = await fetch(`https://api.supabase.com/v1/projects/${project}/database/query`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ query: sql }),
      signal: AbortSignal.timeout(45000),
    });
    if (!response.ok) throw new Error(`Database request failed: HTTP ${response.status}`);
    return response.json();
  };
  const before = await query(`select
    (select count(*) from public.arcade_scores) scores,
    (select count(*) from public.arcade_profiles) profiles,
    (select count(*) from public.arcade_events) events`);
  const backup = await query(`select jsonb_build_object(
    'functions', (select jsonb_agg(pg_get_functiondef(oid)) from pg_proc where pronamespace = 'public'::regnamespace and proname like 'arcade_%' or pronamespace = 'public'::regnamespace and proname in ('submit_score','restore_my_scores')),
    'policies', (select jsonb_agg(to_jsonb(policies)) from pg_policies policies where schemaname = 'public' and tablename like 'arcade_%'),
    'grants', (select jsonb_agg(to_jsonb(grants)) from information_schema.role_routine_grants grants where routine_schema = 'public' and (routine_name like 'arcade_%' or routine_name in ('submit_score','restore_my_scores'))),
    'table_grants', (select jsonb_agg(to_jsonb(grants)) from information_schema.table_privileges grants where table_schema = 'public' and table_name in ('arcade_scores','arcade_profiles','arcade_events')),
    'column_grants', (select jsonb_agg(to_jsonb(grants)) from information_schema.column_privileges grants where table_schema = 'public' and table_name in ('arcade_scores','arcade_profiles','arcade_events')),
    'event_identity', (select identity_generation from information_schema.columns where table_schema='public' and table_name='arcade_events' and column_name='id')
  ) schema_backup`);
  const directory = mkdtempSync(join(tmpdir(), 'arcade-schema-backup-'));
  const backupFile = join(directory, 'schema.json');
  writeFileSync(backupFile, JSON.stringify({ project, digest, before, backup }, null, 2), { mode: 0o600 });
  console.log(`Schema backup: ${backupFile}`);
  await query(sql);
  const after = await query(`select
    (select count(*) from public.arcade_scores) scores,
    (select count(*) from public.arcade_profiles) profiles,
    (select count(*) from public.arcade_events) events,
    has_function_privilege('anon','public.restore_my_scores()','execute') anonymous_restore,
    has_function_privilege('anon','public.submit_score(text,integer,jsonb)','execute') anonymous_submit,
    has_function_privilege('anon','public.arcade_stats(integer)','execute') anonymous_stats,
    public.arcade_valid_game('invented-game') accepts_unknown_game,
    (select bool_or(has_table_privilege(role_name, 'public.' || table_name, 'TRUNCATE,TRIGGER,REFERENCES,DELETE'))
      from unnest(array['anon','authenticated']) role_name
      cross join unnest(array['arcade_scores','arcade_profiles','arcade_events']) table_name) unsafe_table_grants`);
  console.log(JSON.stringify({ project, before, after }));
  const checks = after[0];
  if (checks.anonymous_restore || checks.anonymous_submit || checks.anonymous_stats || checks.accepts_unknown_game || checks.unsafe_table_grants) {
    throw new Error('Post-migration privilege checks failed');
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main().catch(error => { console.error(error.message); process.exitCode = 1; });
}