import type { RowDataPacket } from 'mysql2';
import { AI_PRICES } from '~/config/aiSearch';
import pool from '~/db';

export type UsageKind = 'search' | 'index';

export const costOf = (model: string, input: number, output: number) => {
  const price = AI_PRICES[model] ?? { input: 0, output: 0 };
  return (input * price.input + output * price.output) / 1e6;
};

/** Ghi sổ hỏng không được làm hỏng lượt tìm. */
export async function recordUsage(kind: UsageKind, model: string, input: number, output = 0) {
  await pool
    .query('INSERT INTO ai_usage (kind, model, input_tokens, output_tokens, cost_usd) VALUES (?, ?, ?, ?, ?)', [
      kind,
      model,
      input,
      output,
      costOf(model, input, output),
    ])
    .catch((e) => console.error('[ai-usage] record failed', e));
}

export async function spentToday() {
  const [[row]] = await pool.query<RowDataPacket[]>(
    "SELECT COALESCE(SUM(cost_usd), 0) AS usd FROM ai_usage WHERE kind = 'search' AND created_at >= CURDATE()",
  );
  return Number(row.usd);
}

export async function usageSummary() {
  // mỗi lượt tìm có AI gọi LLM đúng một lần (dòng embedding không có token ra)
  const period = (since: string) => `
    SELECT COALESCE(SUM(kind = 'search' AND output_tokens > 0), 0) AS searches,
      COALESCE(SUM(IF(kind = 'search', cost_usd, 0)), 0) AS searchUsd,
      COALESCE(SUM(IF(kind = 'index', cost_usd, 0)), 0) AS indexUsd
    FROM ai_usage WHERE created_at >= ${since}`;
  const read = async (since: string) => {
    const [[row]] = await pool.query<RowDataPacket[]>(period(since));
    return { searches: Number(row.searches), searchUsd: Number(row.searchUsd), indexUsd: Number(row.indexUsd) };
  };
  const [today, month] = await Promise.all([read('CURDATE()'), read("DATE_FORMAT(CURDATE(), '%Y-%m-01')")]);
  return { today, month };
}
