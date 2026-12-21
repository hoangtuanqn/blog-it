// Cron trên VPS: */5 * * * * cd ~/blog-it/backend && flock -n /tmp/ai-index.lock npx tsx scripts/ai-index.ts
import { AI_SEARCH } from '~/config/aiSearch';
import { env } from '~/config/env';
import pool from '~/db';
import { syncIndex, syncItems } from '~/services/aiIndex';

async function main() {
  if (!env.openaiApiKey || !env.anthropicApiKey) throw new Error('OPENAI_API_KEY and ANTHROPIC_API_KEY are required');
  const result = await syncIndex();
  const items = [await syncItems('repo'), await syncItems('library')];
  await pool.query('DELETE FROM search_log WHERE created_at < NOW() - INTERVAL ? DAY', [AI_SEARCH.logDays]);
  const changed = items.filter((item) => item.indexed || item.removed);
  if (result.indexed || result.failed || changed.length) console.log(new Date().toISOString(), result, changed);
  if (result.failed) process.exitCode = 1;
}

main()
  .catch((e) => {
    console.error(new Date().toISOString(), e);
    process.exitCode = 1;
  })
  .finally(() => pool.end());
