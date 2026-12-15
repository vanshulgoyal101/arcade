// Validate twice locally; --apply additionally deploys and verifies live privacy/retention.
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { createTestDatabase } from './db-test.mjs';
const sql = readFileSync(new URL('../supabase/migrations/20261215_product_analytics.sql', import.meta.url), 'utf8');
const checks = `select
  has_function_privilege('anon','public.arcade_track(jsonb)','execute') intake,
  has_function_privilege('anon','public.arcade_product_stats(integer)','execute') public_stats,
  (select bool_or(has_table_privilege(r, 'public.' || t, 'SELECT,INSERT,UPDATE,DELETE,TRUNCATE'))
    from unnest(array['anon','authenticated']) r cross join
    unnest(array['arcade_product_events','arcade_product_budget']) t) exposed`;
const assertPrivate = row => {
  if (!row.intake || row.public_stats || row.exposed) throw new Error('Analytics permission checks failed');
};
const db = await createTestDatabase();
try {
  await db.exec(sql);
  await db.exec(sql);
  assertPrivate((await db.query(checks)).rows[0]);
} finally { await db.close(); }
console.log('Analytics migration validated, including repeat application');
if (process.argv.includes('--apply')) {
  process.loadEnvFile(fileURLToPath(new URL('../.env', import.meta.url)));
  if (!process.env.SUPABASE_TOKEN) throw new Error('SUPABASE_TOKEN is required');
  const query = async query => {
    const response = await fetch('https://api.supabase.com/v1/projects/tmngedsmgcgbkbkmsnsw/database/query', {
      method: 'POST',
      headers: { Authorization: `Bearer ${process.env.SUPABASE_TOKEN}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ query }), signal: AbortSignal.timeout(45000),
    });
    if (!response.ok) throw new Error(`Analytics migration failed: HTTP ${response.status}`);
    return response.json();
  };
  // Fail before deployment if automated retention cannot be installed.
  const [cron] = await query("select exists(select 1 from pg_extension where extname='pg_cron') available");
  if (!cron.available) throw new Error('Enable pg_cron before applying product analytics');
  await query(sql);
  assertPrivate((await query(checks))[0]);
  const [job] = await query("select count(*)::int n from cron.job where jobname='arcade-product-retention' and active");
  if (job.n !== 1) throw new Error('Analytics retention job missing');
  console.log('Live analytics permissions and daily retention verified');
}
