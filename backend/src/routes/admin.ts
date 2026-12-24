import { vipColumn } from '~/services/vip';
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
import { listInput, sqlFilter } from '~/services/listQuery';
import { activateOrder } from '~/services/orders';
import { usageSummary } from '~/services/aiUsage';
import { AI_SEARCH } from '~/config/aiSearch';
import { newRepos } from '~/services/newRepos';
import { pingIndexNow } from '~/services/indexNow';
import { parseFbPostInput } from '~/services/fbPost';
import { FEEDBACK, PAYMENT, ADMIN_LIST_LIMIT, UPLOAD_LIMIT } from '~/config/constants';

const router = Router();

router.use(loadUser, requireUser, requireAdmin);

router.get('/ai-usage', (_req, res, next) =>
  usageSummary()
    .then((summary) => res.json({ ...summary, dailyBudgetUsd: AI_SEARCH.dailyBudgetUsd }))
    .catch(next),
);

router.get('/new-repos', (req, res, next) =>
  newRepos()
    .then((items) => res.json({ items }))
    .catch(next),
);

type Handler = (req: Request, res: Response) => Promise<unknown>;

const handle = (handler: Handler) => (req: Request, res: Response, next: NextFunction) => handler(req, res).catch(next);

async function rows(sql: string, params: unknown[] = []) {
  const [result] = await db.query<RowDataPacket[]>(sql, params);
  return result;
}

type Filter = ReturnType<typeof sqlFilter>;

/** Đếm và cắt trang ngay trong SQL; `select`, `from`, `order` chỉ nhận chuỗi viết sẵn trong file này. */
async function paginate(
  { select, from, order }: { select: string; from: string; order: string },
  filter: Filter,
  { perPage, offset }: { perPage: number; offset: number },
) {
  const [{ total }] = await rows(`SELECT COUNT(*) AS total FROM ${from} ${filter.where()}`, filter.params);
  const items = await rows(`SELECT ${select} FROM ${from} ${filter.where()} ORDER BY ${order} LIMIT ? OFFSET ?`, [
    ...filter.params,
    perPage,
    offset,
  ]);
  return { items, total: Number(total) };
}

/** Danh sách bài và trang: tab trạng thái, tháng, tìm theo tiêu đề, sắp xếp. */
async function contentList(
  table: 'posts' | 'pages',
  select: string,
  dateColumn: 'created_at' | 'updated_at',
  query: Request['query'],
) {
  const input = listInput(query);
  const filter = sqlFilter();
  const status = input.text('status');
  if (['published', 'draft', 'trash'].includes(status)) filter.add('status = ?', status);
  else filter.add("status <> 'trash'");
  if (input.q) filter.add('title LIKE ?', input.like);
  if (input.text('month')) filter.add(`DATE_FORMAT(${dateColumn}, '%Y-%m') = ?`, input.text('month'));
  if (table === 'posts') {
    if (input.text('category')) filter.add('category = ?', input.text('category'));
    if (input.text('author')) filter.add('author = ?', input.text('author'));
    if (input.text('tags')) {
      filter.add('EXISTS (SELECT 1 FROM post_tags pt WHERE pt.post_id = posts.id AND pt.tag = ?)', input.text('tags'));
    }
  }
  const direction = input.text('dir') === 'asc' ? 'ASC' : 'DESC';
  const column = input.text('sort') === 'title' ? 'title' : dateColumn;
  const result = await paginate({ select, from: table, order: `${column} ${direction}, id` }, filter, input);

  const byStatus = await rows(`SELECT status, COUNT(*) AS count FROM ${table} GROUP BY status`);
  const counts = { all: 0, published: 0, draft: 0, trash: 0 };
  for (const row of byStatus) {
    counts[row.status as keyof typeof counts] = Number(row.count);
    if (row.status !== 'trash') counts.all += Number(row.count);
  }
  const months = await rows(
    `SELECT DISTINCT DATE_FORMAT(${dateColumn}, '%Y-%m') AS month FROM ${table} ORDER BY month DESC`,
  );
  return { ...result, counts, months: months.map((row) => row.month) };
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
      (SELECT COUNT(*) FROM contact_messages WHERE read_at IS NULL) AS unread,
      (SELECT COUNT(*) FROM interview_feedback WHERE kind = 'report' AND status = 'new') AS feedback`);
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
    const list = await contentList(
      'posts',
      `id, slug, title, category, status, thumbnail, author, created_at, updated_at,
         (SELECT COUNT(*) FROM comments c WHERE c.post_id = posts.id) AS comments`,
      'created_at',
      req.query,
    );
    res.json({ ...list, items: await withTags(list.items) });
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
    if (post.status === 'published') pingIndexNow([slug]);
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
    res.json(await contentList('pages', 'id, slug, title, status, updated_at', 'updated_at', req.query));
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

const REPORTED = 'EXISTS (SELECT 1 FROM comment_reports r WHERE r.comment_id = c.id)';

router.get(
  '/comments',
  handle(async (req, res) => {
    const input = listInput(req.query);
    const filter = sqlFilter();
    if (input.text('tab') === 'hidden') filter.add("c.status = 'hidden'");
    if (input.text('tab') === 'pending') filter.add("c.status = 'pending'");
    if (input.text('tab') === 'reported') filter.add(REPORTED);
    if (input.q) filter.add('(u.name LIKE ? OR c.body LIKE ?)', input.like, input.like);
    const list = await paginate(
      {
        select: `c.id, c.body, c.status, c.created_at AS createdAt, u.name, u.picture, ${vipColumn('u.id')}, p.slug, p.title,
          (SELECT COUNT(*) FROM comment_reports r WHERE r.comment_id = c.id) AS reports`,
        from: 'comments c JOIN users u ON u.id = c.user_id JOIN posts p ON p.id = c.post_id',
        order: 'reports DESC, c.created_at DESC, c.id DESC',
      },
      filter,
      input,
    );
    const [counts] = await rows(`SELECT COUNT(*) AS \`all\`,
      CAST(COALESCE(SUM(c.status = 'hidden'), 0) AS UNSIGNED) AS hidden,
      CAST(COALESCE(SUM(c.status = 'pending'), 0) AS UNSIGNED) AS pending,
      CAST(COALESCE(SUM(${REPORTED}), 0) AS UNSIGNED) AS reported
      FROM comments c`);
    res.json({ ...list, counts });
  }),
);

router.get(
  '/orders',
  handle(async (req, res) => {
    const input = listInput(req.query);
    const filter = sqlFilter();
    const status = input.text('status');
    if (['pending', 'paid'].includes(status)) filter.add('o.status = ?', status);
    if (input.q) filter.add('(o.code LIKE ? OR u.email LIKE ? OR u.name LIKE ?)', input.like, input.like, input.like);
    const list = await paginate(
      {
        select: `o.id, o.code, o.months, o.amount, o.status, o.sepay_id AS sepayId, o.created_at AS createdAt,
          o.expires_at AS expiresAt, u.name, u.email, (o.expires_at <= NOW()) AS ended,
          (o.status = 'pending' AND o.created_at < DATE_SUB(NOW(), INTERVAL ${PAYMENT.payMinutes} MINUTE)) AS overdue`,
        from: 'orders o JOIN users u ON u.id = o.user_id',
        order: 'o.id DESC',
      },
      filter,
      input,
    );
    const [counts] = await rows(`SELECT COUNT(*) AS \`all\`,
      CAST(COALESCE(SUM(status = 'pending'), 0) AS UNSIGNED) AS pending,
      CAST(COALESCE(SUM(status = 'paid'), 0) AS UNSIGNED) AS paid
      FROM orders`);
    res.json({ ...list, counts });
  }),
);

router.post(
  '/orders/:code/activate',
  handle(async (req, res) => {
    const code = String(req.params.code);
    if (!(await activateOrder(code, null))) return res.status(409).json({ error: 'Đơn không còn chờ thanh toán' });
    console.info(`${req.user!.email} kích hoạt tay đơn ${code}`);
    res.json({ ok: true });
  }),
);

router.get(
  '/users',
  handle(async (req, res) => {
    const input = listInput(req.query);
    const filter = sqlFilter();
    if (input.q) filter.add('(u.name LIKE ? OR u.email LIKE ?)', input.like, input.like);
    res.json(
      await paginate(
        {
          select: `u.id, u.name, u.email, u.picture, ${vipColumn('u.id')}, u.created_at AS createdAt, u.last_login_at AS lastLoginAt,
            (SELECT COUNT(*) FROM comments c WHERE c.user_id = u.id) AS comments`,
          from: 'users u',
          order: 'u.created_at DESC, u.id DESC',
        },
        filter,
        input,
      ),
    );
  }),
);

router.get(
  '/messages',
  handle(async (req, res) => {
    const input = listInput(req.query);
    const filter = sqlFilter();
    if (input.q) {
      filter.add('(name LIKE ? OR email LIKE ? OR message LIKE ?)', input.like, input.like, input.like);
    }
    res.json(
      await paginate(
        {
          select: 'id, name, email, message, read_at AS readAt, created_at AS createdAt',
          from: 'contact_messages',
          order: 'created_at DESC, id DESC',
        },
        filter,
        input,
      ),
    );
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
  '/feedback',
  handle(async (req, res) => {
    const input = listInput(req.query);
    const kind = input.text('tab') === 'review' ? 'review' : 'report';
    const filter = sqlFilter();
    filter.add('f.kind = ?', kind);
    if (FEEDBACK.statuses.includes(input.text('status'))) filter.add('f.status = ?', input.text('status'));
    if (input.q) {
      filter.add(
        '(u.name LIKE ? OR u.email LIKE ? OR f.message LIKE ? OR f.label LIKE ?)',
        input.like,
        input.like,
        input.like,
        input.like,
      );
    }
    const [summary] = await db.query<RowDataPacket[]>(
      `SELECT CAST(COALESCE(SUM(kind = 'report'), 0) AS UNSIGNED) AS reports,
         CAST(COALESCE(SUM(kind = 'review'), 0) AS UNSIGNED) AS reviews,
         ROUND(AVG(rating), 1) AS rating
       FROM interview_feedback`,
    );
    res.json({
      ...(await paginate(
        {
          select: `f.id, f.label, f.rating, f.score, f.reason, f.message, f.status, f.admin_note AS adminNote,
            f.created_at AS createdAt, u.name, u.email, q.title AS question`,
          from: `interview_feedback f JOIN users u ON u.id = f.user_id
            LEFT JOIN interview_questions q ON q.id = f.question_id`,
          order: 'f.created_at DESC, f.id DESC',
        },
        filter,
        input,
      )),
      summary: summary[0],
    });
  }),
);
router.post(
  '/feedback/:id',
  handle(async (req, res) => {
    const status = String(req.body?.status ?? '');
    if (!FEEDBACK.statuses.includes(status)) return res.status(400).json({ error: 'Trạng thái không hợp lệ' });
    const note = String(req.body?.adminNote ?? '')
      .trim()
      .slice(0, FEEDBACK.messageMax);
    await db.execute('UPDATE interview_feedback SET status = ?, admin_note = ? WHERE id = ?', [
      status,
      note,
      Number(req.params.id) || 0,
    ]);
    res.json({ ok: true });
  }),
);
router.delete(
  '/feedback/:id',
  handle(async (req, res) => {
    await db.execute('DELETE FROM interview_feedback WHERE id = ?', [Number(req.params.id) || 0]);
    res.json({ ok: true });
  }),
);

router.get(
  '/tags',
  handle(async (req, res) => {
    const input = listInput(req.query);
    const filter = sqlFilter();
    if (input.q) filter.add('t.name LIKE ?', input.like);
    res.json(
      await paginate(
        {
          select: 't.name, (SELECT COUNT(*) FROM post_tags pt WHERE pt.tag = t.name) AS count',
          from: 'tags t',
          order: 'count DESC, t.name',
        },
        filter,
        input,
      ),
    );
  }),
);

router.get(
  '/categories',
  handle(async (req, res) => {
    const input = listInput(req.query);
    const filter = sqlFilter();
    filter.add("status <> 'trash' AND category <> ''");
    if (input.q) filter.add('category LIKE ?', input.like);
    res.json(
      await paginate(
        {
          select: 'name, count',
          from: `(SELECT category AS name, COUNT(*) AS count FROM posts ${filter.where()} GROUP BY category) grouped`,
          order: 'name',
        },
        { ...sqlFilter(), params: filter.params },
        input,
      ),
    );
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
  '/fb-posts',
  handle(async (req, res) => {
    const input = listInput(req.query);
    const filter = sqlFilter();
    if (input.q) filter.add('(title LIKE ? OR body LIKE ?)', input.like, input.like);
    const postSlug = input.text('post_slug');
    if (postSlug) filter.add('post_slug = ?', postSlug);
    const mode = input.text('mode');
    if (mode === 'personal' || mode === 'group') filter.add('mode = ?', mode);
    res.json(
      await paginate(
        {
          select:
            'id, title, mode, group_name AS groupName, post_slug AS postSlug, body, first_comment AS firstComment, status, posted_at AS postedAt, updated_at AS updatedAt',
          from: 'fb_posts',
          order: 'updated_at DESC, id DESC',
        },
        filter,
        input,
      ),
    );
  }),
);

async function saveFbPost(req: Request, res: Response, id: number | null) {
  const input = parseFbPostInput(req.body);
  if ('error' in input) return res.status(400).json({ error: input.error });
  const postedAt = input.status === 'posted' ? 'COALESCE(posted_at, NOW())' : 'NULL';
  if (id) {
    const [result] = await db.query<ResultSetHeader>(`UPDATE fb_posts SET ?, posted_at = ${postedAt} WHERE id = ?`, [
      input,
      id,
    ]);
    if (!result.affectedRows) return res.status(404).json({ error: 'Không tìm thấy bài' });
  } else {
    await db.query(`INSERT INTO fb_posts SET ?, posted_at = ${input.status === 'posted' ? 'NOW()' : 'NULL'}`, [input]);
  }
  res.status(id ? 200 : 201).json({ ok: true });
}

router.post(
  '/fb-posts',
  handle((req, res) => saveFbPost(req, res, null)),
);
router.put(
  '/fb-posts/:id',
  handle((req, res) => saveFbPost(req, res, Number(req.params.id) || -1)),
);
router.delete(
  '/fb-posts/:id',
  handle(async (req, res) => {
    await db.query('DELETE FROM fb_posts WHERE id = ?', [Number(req.params.id)]);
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
  handle(async (req, res) => {
    const input = listInput(req.query);
    const all = await listMedia();
    const folder = input.text('folder');
    const needle = input.q.toLowerCase();
    const found = all.filter((file) => (!folder || file.folder === folder) && file.name.toLowerCase().includes(needle));
    res.json({
      items: found.slice(input.offset, input.offset + input.perPage),
      total: found.length,
      folders: [...new Set(all.map((file) => file.folder))].sort(),
    });
  }),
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
