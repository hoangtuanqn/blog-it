import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import express, { Router, type NextFunction, type Request, type Response } from 'express';
import type { ResultSetHeader, RowDataPacket } from 'mysql2';
import db from '~/db';
import { loadUser, requireAdmin, requireUser } from '~/auth';
import { withTags } from '~/controllers/posts';
import { imageExtension, listMedia, mediaPath, safeBaseName } from '~/services/media';
import { parsePageInput, parsePostInput, tagName } from '~/services/postInput';
import { ADMIN_LIST_LIMIT, UPLOAD_LIMIT } from '~/config/constants';

const router = Router();

router.use(loadUser, requireUser, requireAdmin);

type Handler = (req: Request, res: Response) => Promise<unknown>;

const handle = (handler: Handler) => (req: Request, res: Response, next: NextFunction) => handler(req, res).catch(next);

async function rows(sql: string, params: unknown[] = []) {
  const [result] = await db.query<RowDataPacket[]>(sql, params);
  return result;
}

router.get(
  '/stats',
  handle(async (req, res) => {
    const [stats] = await rows(`SELECT
      (SELECT COUNT(*) FROM posts WHERE status = 'published') AS published,
      (SELECT COUNT(*) FROM posts WHERE status = 'draft') AS drafts,
      (SELECT COUNT(*) FROM pages WHERE status <> 'trash') AS pages,
      (SELECT COUNT(*) FROM users) AS users,
      (SELECT COUNT(*) FROM comments) AS comments,
      (SELECT COUNT(DISTINCT comment_id) FROM comment_reports) AS reports,
      (SELECT COUNT(*) FROM contact_messages WHERE read_at IS NULL) AS unread`);
    const top = await rows(`SELECT p.slug, p.title, CAST(SUM(h.read_count) AS UNSIGNED) AS reads_count
      FROM reading_history h JOIN posts p ON p.id = h.post_id
      WHERE p.status = 'published'
      GROUP BY p.id ORDER BY reads_count DESC LIMIT 5`);
    res.json({ ...stats, top });
  }),
);

router.get(
  '/posts',
  handle(async (req, res) => {
    const items = await rows(
      `SELECT id, slug, title, category, status, thumbnail, author, created_at, updated_at,
         (SELECT COUNT(*) FROM comments c WHERE c.post_id = posts.id) AS comments
       FROM posts ORDER BY created_at DESC`,
    );
    res.json({ items: await withTags(items) });
  }),
);

router.get(
  '/posts/:id',
  handle(async (req, res) => {
    const found = await rows('SELECT * FROM posts WHERE id = ?', [req.params.id]);
    if (!found.length) return res.status(404).json({ error: 'Không tìm thấy bài' });
    const [post] = await withTags(found);
    res.json(post);
  }),
);

async function savePost(req: Request, res: Response, id: string | null) {
  const { post, error } = parsePostInput(req.body);
  if (error) return res.status(400).json({ error });

  const connection = await db.getConnection();
  const postId = id ?? crypto.randomUUID();
  const { tags, created_at, slug, ...fields } = post;
  try {
    await connection.beginTransaction();
    if (id) {
      // slug không đổi sau khi tạo: đổi là gãy link đã chia sẻ và link đã index
      const [result] = await connection.query<ResultSetHeader>(
        'UPDATE posts SET ?, created_at = COALESCE(?, created_at), updated_at = NOW() WHERE id = ?',
        [fields, created_at, id],
      );
      if (!result.affectedRows) {
        await connection.rollback();
        return res.status(404).json({ error: 'Không tìm thấy bài' });
      }
    } else {
      await connection.query('INSERT INTO posts SET ?, created_at = COALESCE(?, NOW())', [
        { id: postId, slug, ...fields },
        created_at,
      ]);
    }
    await connection.query('DELETE FROM post_tags WHERE post_id = ?', [postId]);
    for (const tag of tags) {
      await connection.query('INSERT IGNORE INTO tags (name) VALUES (?)', [tag]);
      await connection.query('INSERT IGNORE INTO post_tags (post_id, tag) VALUES (?, ?)', [postId, tag]);
    }
    await connection.commit();
    res.status(id ? 200 : 201).json({ id: postId });
  } catch (e) {
    await connection.rollback();
    if ((e as { code?: string }).code === 'ER_DUP_ENTRY') return res.status(409).json({ error: 'Slug đã tồn tại' });
    throw e;
  } finally {
    connection.release();
  }
}

router.post(
  '/posts',
  handle((req, res) => savePost(req, res, null)),
);
router.put(
  '/posts/:id',
  handle((req, res) => savePost(req, res, req.params.id as string)),
);
/** Thao tác trạng thái kiểu WordPress; chỉ xóa vĩnh viễn được thứ đã nằm trong thùng rác. */
const bulk = (table: 'posts' | 'pages') =>
  handle(async (req, res) => {
    const ids = Array.isArray(req.body?.ids) ? req.body.ids.map(String).slice(0, ADMIN_LIST_LIMIT) : [];
    const { action } = req.body ?? {};
    if (!ids.length || !['draft', 'trash', 'restore', 'delete'].includes(action)) {
      return res.status(400).json({ error: 'Chưa chọn mục hoặc hành động' });
    }
    if (action === 'delete') {
      await db.query(`DELETE FROM ${table} WHERE id IN (?) AND status = 'trash'`, [ids]);
    } else {
      // khôi phục luôn về nháp để bài không tự lộ ra ngoài
      const status = action === 'trash' ? 'trash' : 'draft';
      await db.query(`UPDATE ${table} SET status = ?, updated_at = NOW() WHERE id IN (?)`, [status, ids]);
    }
    res.json({ ok: true });
  });

router.post('/posts-bulk', bulk('posts'));
router.post('/pages-bulk', bulk('pages'));

router.get(
  '/pages',
  handle(async (req, res) => {
    const items = await rows('SELECT id, slug, title, status, updated_at FROM pages ORDER BY title');
    res.json({ items });
  }),
);
router.get(
  '/pages/:id',
  handle(async (req, res) => {
    const [page] = await rows('SELECT * FROM pages WHERE id = ?', [req.params.id]);
    if (!page) return res.status(404).json({ error: 'Không tìm thấy trang' });
    res.json(page);
  }),
);

async function savePage(req: Request, res: Response, id: string | null) {
  const { page, error } = parsePageInput(req.body);
  if (error) return res.status(400).json({ error });
  const { slug, ...fields } = page;

  if (id) {
    const [result] = await db.query<ResultSetHeader>('UPDATE pages SET ?, updated_at = NOW() WHERE id = ?', [
      fields,
      id,
    ]);
    if (!result.affectedRows) return res.status(404).json({ error: 'Không tìm thấy trang' });
    return res.json({ id });
  }
  const taken = await rows('SELECT 1 FROM pages WHERE slug = ? UNION SELECT 1 FROM posts WHERE slug = ?', [slug, slug]);
  if (taken.length) return res.status(409).json({ error: 'Slug đã tồn tại' });
  const pageId = crypto.randomUUID();
  await db.query('INSERT INTO pages SET ?', [{ id: pageId, slug, ...fields }]);
  res.status(201).json({ id: pageId });
}

router.post(
  '/pages',
  handle((req, res) => savePage(req, res, null)),
);
router.put(
  '/pages/:id',
  handle((req, res) => savePage(req, res, req.params.id as string)),
);

router.get(
  '/comments',
  handle(async (req, res) => {
    const items = await rows(
      `SELECT c.id, c.body, c.status, c.created_at AS createdAt, u.name, u.picture, p.slug, p.title,
         (SELECT COUNT(*) FROM comment_reports r WHERE r.comment_id = c.id) AS reports
       FROM comments c JOIN users u ON u.id = c.user_id JOIN posts p ON p.id = c.post_id
       ORDER BY reports DESC, c.created_at DESC LIMIT ?`,
      [ADMIN_LIST_LIMIT],
    );
    res.json({ items });
  }),
);

router.get(
  '/users',
  handle(async (req, res) => {
    const items = await rows(
      `SELECT u.id, u.name, u.email, u.picture, u.created_at AS createdAt, u.last_login_at AS lastLoginAt,
         (SELECT COUNT(*) FROM comments c WHERE c.user_id = u.id) AS comments
       FROM users u ORDER BY u.created_at DESC LIMIT ?`,
      [ADMIN_LIST_LIMIT],
    );
    res.json({ items });
  }),
);

router.get(
  '/messages',
  handle(async (req, res) => {
    const items = await rows(
      `SELECT id, name, email, message, read_at AS readAt, created_at AS createdAt
       FROM contact_messages ORDER BY created_at DESC LIMIT ?`,
      [ADMIN_LIST_LIMIT],
    );
    res.json({ items });
  }),
);
router.post(
  '/messages/:id/read',
  handle(async (req, res) => {
    await db.query('UPDATE contact_messages SET read_at = NOW() WHERE id = ?', [Number(req.params.id)]);
    res.json({ ok: true });
  }),
);
router.delete(
  '/messages/:id',
  handle(async (req, res) => {
    await db.query('DELETE FROM contact_messages WHERE id = ?', [Number(req.params.id)]);
    res.json({ ok: true });
  }),
);

router.get(
  '/tags',
  handle(async (req, res) => {
    const items = await rows(
      `SELECT t.name, COUNT(pt.post_id) AS count FROM tags t LEFT JOIN post_tags pt ON pt.tag = t.name
       GROUP BY t.name ORDER BY count DESC, t.name`,
    );
    res.json({ items });
  }),
);
router.post(
  '/tags',
  handle(async (req, res) => {
    const name = tagName(String(req.body?.name ?? ''));
    if (!name) return res.status(400).json({ error: 'Thiếu tên thẻ' });
    await db.query('INSERT IGNORE INTO tags (name) VALUES (?)', [name]);
    res.status(201).json({ ok: true });
  }),
);
router.delete(
  '/tags/:name',
  handle(async (req, res) => {
    await db.query('DELETE FROM tags WHERE name = ?', [req.params.name]);
    res.json({ ok: true });
  }),
);

router.get(
  '/ads',
  handle(async (req, res) => res.json({ items: await rows('SELECT * FROM ads ORDER BY id') })),
);

async function saveAd(req: Request, res: Response, id: number | null) {
  const { title, link, image, image_wide, keywords, active } = req.body ?? {};
  const ad = {
    title: String(title ?? '')
      .trim()
      .slice(0, 150),
    link: String(link ?? '')
      .trim()
      .slice(0, 1000),
    image: String(image ?? '')
      .trim()
      .slice(0, 255),
    image_wide: String(image_wide ?? '')
      .trim()
      .slice(0, 255),
    keywords: String(keywords ?? '')
      .trim()
      .slice(0, 500),
    active: active ? 1 : 0,
  };
  if (!ad.title || !/^https:\/\//.test(ad.link) || !/^(\/media\/|https:\/\/)/.test(ad.image)) {
    return res.status(400).json({ error: 'Cần tên, link https và ảnh (/media/… hoặc https)' });
  }
  if (ad.image_wide && !/^(\/media\/|https:\/\/)/.test(ad.image_wide)) {
    return res.status(400).json({ error: 'Ảnh ngang phải là /media/… hoặc https' });
  }
  if (id) await db.query('UPDATE ads SET ? WHERE id = ?', [ad, id]);
  else await db.query('INSERT INTO ads SET ?', [ad]);
  res.status(id ? 200 : 201).json({ ok: true });
}

router.post(
  '/ads',
  handle((req, res) => saveAd(req, res, null)),
);
router.put(
  '/ads/:id',
  handle((req, res) => saveAd(req, res, Number(req.params.id) || -1)),
);
router.delete(
  '/ads/:id',
  handle(async (req, res) => {
    await db.query('DELETE FROM ads WHERE id = ?', [Number(req.params.id)]);
    res.json({ ok: true });
  }),
);

router.get(
  '/media',
  handle(async (req, res) => res.json({ items: await listMedia() })),
);
router.post(
  '/media',
  express.raw({ type: 'image/*', limit: UPLOAD_LIMIT }),
  handle(async (req, res) => {
    const data = Buffer.isBuffer(req.body) ? req.body : null;
    const extension = data && imageExtension(data);
    if (!data || !extension) return res.status(400).json({ error: 'Chỉ nhận ảnh PNG, JPG, GIF hoặc WebP' });

    const folder = String(req.query.folder || '');
    let name = `${safeBaseName(String(req.query.name || ''))}.${extension}`;
    let file = mediaPath(folder, name);
    if (!file) return res.status(400).json({ error: 'Tên thư mục không hợp lệ' });

    await fs.mkdir(path.dirname(file), { recursive: true });
    if (await fs.stat(file).catch(() => null)) {
      name = name.replace(`.${extension}`, `-${Date.now()}.${extension}`);
      file = mediaPath(folder, name)!;
    }
    await fs.writeFile(file, data, { flag: 'wx' });
    res.status(201).json({ url: `/media/${folder}/${name}` });
  }),
);
router.delete(
  '/media',
  handle(async (req, res) => {
    const file = mediaPath(String(req.query.folder || ''), String(req.query.name || ''));
    if (!file) return res.status(400).json({ error: 'Đường dẫn không hợp lệ' });
    await fs.rm(file, { force: true });
    res.json({ ok: true });
  }),
);

export default router;
