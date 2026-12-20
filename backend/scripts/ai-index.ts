// Cron trên VPS: */5 * * * * cd ~/blog-it/backend && flock -n /tmp/ai-index.lock npx tsx scripts/ai-index.ts
import { AI_SEARCH } from '~/config/aiSearch';
import { env } from '~/config/env';
import pool from '~/db';
import { syncIndex } from '~/services/aiIndex';

async function main() {
  if (!env.openaiApiKey || !env.anthropicApiKey) throw new Error('OPENAI_API_KEY and ANTHROPIC_API_KEY are required');
  const result = await syncIndex();
  await pool.query('DELETE FROM search_log WHERE created_at < NOW() - INTERVAL ? DAY', [AI_SEARCH.logDays]);
  if (result.indexed || result.failed) console.log(new Date().toISOString(), result);
  if (result.failed) process.exitCode = 1;
}

main()
  .catch((e) => {
    console.error(new Date().toISOString(), e);
    process.exitCode = 1;
  })
  .finally(() => pool.end());
