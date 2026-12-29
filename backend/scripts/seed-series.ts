import type { RowDataPacket } from 'mysql2';
import pool from '~/db';

const CREATE_SERIES = `
CREATE TABLE IF NOT EXISTS series (
  id INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
  slug VARCHAR(191) NOT NULL UNIQUE,
  title VARCHAR(255) NOT NULL,
  description TEXT NOT NULL,
  thumbnail VARCHAR(255) NOT NULL DEFAULT '',
  planned_count INT NOT NULL DEFAULT 0,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`;

const CREATE_SERIES_POSTS = `
CREATE TABLE IF NOT EXISTS series_posts (
  series_id INT NOT NULL,
  post_id CHAR(36) NOT NULL,
  position INT NOT NULL,
  PRIMARY KEY (series_id, post_id),
  UNIQUE KEY uq_series_pos (series_id, position),
  KEY idx_series_post (post_id),
  FOREIGN KEY (series_id) REFERENCES series(id) ON DELETE CASCADE,
  FOREIGN KEY (post_id) REFERENCES posts(id) ON DELETE CASCADE
) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`;

interface SeedItem {
  slug: string;
  title: string;
  description: string;
  thumbnail: string;
  plannedCount: number;
  postSlugs: string[];
}

const ITEMS: SeedItem[] = [
  {
    slug: 'kiem-toan-giao-tiep-llm-franz',
    title: 'Kiểm toán giao tiếp LLM với FRANZ',
    description:
      'Loạt 8 bài mổ xẻ nghiên cứu Not What, But How (EMNLP 2026): từ Response Framing, khung kiểm toán FRANZ, 376.350 câu hỏi SQUARE, thống kê GEE đến 4 lỗ hổng của LLM-as-a-Judge.',
    thumbnail: '/media/response-framing-trong-llm-la-gi/response-framing-cover-v3.avif',
    plannedCount: 8,
    postSlugs: ['response-framing-trong-llm-la-gi'],
  },
];

async function main() {
  await pool.execute(CREATE_SERIES);
  await pool.execute(CREATE_SERIES_POSTS);

  for (const item of ITEMS) {
    await pool.execute(
      `INSERT INTO series (slug, title, description, thumbnail, planned_count)
       VALUES (?, ?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE
         title = VALUES(title),
         description = VALUES(description),
         thumbnail = VALUES(thumbnail),
         planned_count = VALUES(planned_count)`,
      [item.slug, item.title, item.description, item.thumbnail, item.plannedCount],
    );

    const [seriesRows] = await pool.execute<RowDataPacket[]>('SELECT id FROM series WHERE slug = ?', [item.slug]);
    const seriesId = Number(seriesRows[0].id);

    for (let i = 0; i < item.postSlugs.length; i += 1) {
      const postSlug = item.postSlugs[i];
      const [postRows] = await pool.execute<RowDataPacket[]>('SELECT id FROM posts WHERE slug = ?', [postSlug]);
      if (!postRows.length) {
        console.warn(`Post not found: ${postSlug}`);
        continue;
      }
      const postId = String(postRows[0].id);
      const position = i + 1;
      await pool.execute(
        `INSERT INTO series_posts (series_id, post_id, position)
         VALUES (?, ?, ?)
         ON DUPLICATE KEY UPDATE position = VALUES(position)`,
        [seriesId, postId, position],
      );
    }
  }

  const [all] = await pool.query<RowDataPacket[]>(
    `SELECT s.slug, s.title, s.planned_count, COUNT(sp.post_id) AS linked
     FROM series s
     LEFT JOIN series_posts sp ON sp.series_id = s.id
     GROUP BY s.id`,
  );
  console.log(all);
  await pool.end();
}

main().catch((e) => {
  console.error(e.message);
  process.exit(1);
});
