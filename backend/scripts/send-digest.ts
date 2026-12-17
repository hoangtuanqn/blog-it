import type { RowDataPacket } from 'mysql2';
import db from '~/db';
import { sendDigest } from '~/mail';
import { env } from '~/config/env';
import { DIGEST } from '~/config/constants';

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

async function main() {
  const [subscribers] = await db.query<RowDataPacket[]>(
    `SELECT s.user_id, s.token, COALESCE(s.last_digest_at, s.confirmed_at) AS since, u.email, u.name
     FROM notify_subs s JOIN users u ON u.id = s.user_id
     WHERE s.confirmed_at IS NOT NULL
       AND (s.last_digest_at IS NULL OR s.last_digest_at < DATE_SUB(NOW(), INTERVAL ? DAY))`,
    [DIGEST.minGapDays],
  );

  let mailed = 0;
  for (const subscriber of subscribers) {
    const [posts] = await db.query<RowDataPacket[]>(
      `SELECT p.slug, p.title, p.lede, p.meta_description, p.category, p.read_minutes, p.thumbnail FROM posts p
       WHERE p.status = 'published' AND p.created_at > ?
         AND EXISTS (
           SELECT 1 FROM post_tags pt JOIN notify_topics nt ON nt.tag = pt.tag AND nt.user_id = ?
           WHERE pt.post_id = p.id
         )
       ORDER BY p.created_at DESC LIMIT ?`,
      [subscriber.since, subscriber.user_id, DIGEST.maxPosts],
    );
    if (!posts.length) continue;

    try {
      if (env.dryRun) {
        console.log(`[dry-run] ${subscriber.email}: ${posts.map((post) => post.slug).join(', ')}`);
      } else {
        await sendDigest(
          subscriber as Parameters<typeof sendDigest>[0],
          subscriber.token,
          posts as Parameters<typeof sendDigest>[2],
        );
        await db.execute('UPDATE notify_subs SET last_digest_at = NOW() WHERE user_id = ?', [subscriber.user_id]);
      }
      mailed++;
    } catch (e) {
      const error = e as Error & { status?: number };
      console.error(`[digest] ${subscriber.email}: ${error.message}`);
      if (error.status === DIGEST.rateLimitStatus) break;
    }
    await sleep(DIGEST.sleepMs);
  }

  console.log(`[digest] subscribers=${subscribers.length} mailed=${mailed}`);
  await db.end();
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
