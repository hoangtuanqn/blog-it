// Weekly digest: for each confirmed subscriber, mail the posts published since their last digest that match their topics.
// Run from cron/pm2 once a week:  npx tsx scripts/send-digest.ts   (DRY_RUN=1 prints instead of sending)
import 'dotenv/config';
import type { RowDataPacket } from 'mysql2';
import db from '../src/db';
import { sendDigest } from '../src/mail';

const MIN_GAP_DAYS = 6; // guard against an accidental double run
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

(async () => {
  const [subs] = await db.query<RowDataPacket[]>(
    `SELECT s.user_id, s.token, COALESCE(s.last_digest_at, s.confirmed_at) AS since, u.email, u.name
     FROM notify_subs s JOIN users u ON u.id = s.user_id
     WHERE s.confirmed_at IS NOT NULL AND (s.last_digest_at IS NULL OR s.last_digest_at < DATE_SUB(NOW(), INTERVAL ? DAY))`, [MIN_GAP_DAYS]);
  let sent = 0;
  for (const s of subs) {
    const [posts] = await db.query<RowDataPacket[]>(
      `SELECT p.slug, p.title, p.lede, p.meta_description, p.category, p.read_minutes, p.thumbnail FROM posts p
       WHERE p.status = 'published' AND p.created_at > ?
         AND EXISTS (SELECT 1 FROM post_tags pt JOIN notify_topics nt ON nt.tag = pt.tag AND nt.user_id = ? WHERE pt.post_id = p.id)
       ORDER BY p.created_at DESC LIMIT 10`, [s.since, s.user_id]);
    if (!posts.length) continue;
    try {
      if (process.env.DRY_RUN) console.log(`[dry-run] ${s.email}: ${posts.map((p) => p.slug).join(', ')}`);
      else { await sendDigest(s as Parameters<typeof sendDigest>[0], s.token, posts as Parameters<typeof sendDigest>[2]); await db.execute('UPDATE notify_subs SET last_digest_at = NOW() WHERE user_id = ?', [s.user_id]); }
      sent++;
    } catch (e) {
      const err = e as Error & { status?: number };
      console.error(`[digest] ${s.email}: ${err.message}`);
      if (err.status === 429) break; // Resend rate/daily limit reached; the rest go next run
    }
    await sleep(200);
  }
  console.log(`[digest] subscribers=${subs.length} mailed=${sent}`);
  await db.end();
})().catch((e) => { console.error(e); process.exit(1); });
