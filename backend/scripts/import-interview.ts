/*
 * Nhập đề phỏng vấn từ markdown:  tsx scripts/import-interview.ts <thư mục gốc> <Chủ đề/đề.md> [--write] [--publish]
 * Không có --write thì chỉ đọc và báo cáo. --publish cho hiện lên web (mặc định là nháp).
 */
import 'dotenv/config';
import { readFileSync } from 'fs';
import path from 'path';
import type { ResultSetHeader } from 'mysql2';
import db from '~/db';
import { freePositions } from '~/services/interviewAccess';
import { parseInterviewFile, slugify } from '~/services/interviewImport';

async function main() {
  const flags = new Set(process.argv.filter((arg) => arg.startsWith('--')));
  const [root, file] = process.argv.slice(2).filter((arg) => !arg.startsWith('--'));
  if (!root || !file) throw new Error('Thiếu <thư mục gốc> <Chủ đề/đề.md>');

  const questions = parseInterviewFile(readFileSync(path.join(root, file), 'utf8'));
  const free = freePositions(questions);
  const topicName = path.basename(path.dirname(path.join(root, file))).normalize('NFC');
  const setSlug = slugify(path.basename(file, '.md'));
  const setName = questions[0].topicLabel;
  console.log(`${topicName} / ${setName}: ${questions.length} câu, ${free.size} câu miễn phí`);
  if (!flags.has('--write')) return console.log('Chạy thử, chưa ghi DB (thêm --write để ghi).');

  const connection = await db.getConnection();
  try {
    await connection.beginTransaction();
    const upsert = async (sql: string, values: (string | number)[]) =>
      (await connection.execute<ResultSetHeader>(sql, values))[0].insertId;
    const topicId = await upsert(
      `INSERT INTO interview_topics (slug, name) VALUES (?, ?)
       ON DUPLICATE KEY UPDATE id = LAST_INSERT_ID(id), name = VALUES(name)`,
      [slugify(topicName), topicName],
    );
    const setId = await upsert(
      `INSERT INTO interview_sets (topic_id, slug, name) VALUES (?, ?, ?)
       ON DUPLICATE KEY UPDATE id = LAST_INSERT_ID(id), name = VALUES(name)`,
      [topicId, setSlug, setName],
    );
    for (const q of questions) {
      await connection.execute(
        `INSERT INTO interview_questions (set_id, position, slug, title, level, kind, answer_md,
           key_points_md, followups_md, mistakes_md, is_free)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
         ON DUPLICATE KEY UPDATE slug = VALUES(slug), title = VALUES(title), level = VALUES(level),
           kind = VALUES(kind), answer_md = VALUES(answer_md), key_points_md = VALUES(key_points_md),
           followups_md = VALUES(followups_md), mistakes_md = VALUES(mistakes_md), is_free = VALUES(is_free)`,
        [
          setId,
          q.position,
          q.slug,
          q.title,
          q.level,
          q.kind,
          q.answer,
          q.keyPoints,
          q.followups,
          q.mistakes,
          free.has(q.position) ? 1 : 0,
        ],
      );
    }
    if (flags.has('--publish')) {
      await connection.execute("UPDATE interview_questions SET status = 'published' WHERE set_id = ?", [setId]);
    }
    await connection.commit();
    console.log(flags.has('--publish') ? 'Đã ghi và xuất bản.' : 'Đã ghi ở trạng thái nháp.');
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
}

main()
  .catch((error) => {
    console.error(error.message);
    process.exitCode = 1;
  })
  .finally(() => db.end());
