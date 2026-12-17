import type { NextFunction, Request, Response } from 'express';
import type { RowDataPacket } from 'mysql2';
import pool from '../db';

export const BRIEF = 'p.id, p.slug, p.title, p.meta_description, p.lede, p.category, p.read_minutes, p.thumbnail, p.author, p.created_at, p.updated_at';

// attach tags[] to rows (one query for all rows)
export async function withTags<T extends RowDataPacket>(rows: T[]) {
  if (!rows.length) return rows;
  const ids = rows.map((r) => r.id);
  const [tr] = await pool.query<RowDataPacket[]>('SELECT post_id, tag FROM post_tags WHERE post_id IN (?) ORDER BY tag', [ids]);
  return rows.map((r) => ({ ...r, tags: tr.filter((t) => t.post_id === r.id).map((t) => t.tag) }));
}

export const list = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { category, tag, q } = req.query as Record<string, string | undefined>;
    const limit = Math.min(Math.max(parseInt(String(req.query.limit)) || 20, 1), 100);
    const offset = Math.max(parseInt(String(req.query.offset)) || 0, 0);
    let where = "WHERE p.status = 'published'";
    const params: (string | number)[] = [];
    if (category) { where += ' AND p.category = ?'; params.push(category); }
    if (tag) { where += ' AND EXISTS (SELECT 1 FROM post_tags t WHERE t.post_id = p.id AND t.tag = ?)'; params.push(tag); }
    if (q) { where += ' AND (p.title LIKE ? OR p.lede LIKE ?)'; params.push(`%${q}%`, `%${q}%`); }
    const [[{ total }]] = await pool.execute<RowDataPacket[]>(`SELECT COUNT(*) AS total FROM posts p ${where}`, params);
    const [rows] = await pool.query<RowDataPacket[]>(
      `SELECT ${BRIEF} FROM posts p ${where} ORDER BY p.created_at DESC LIMIT ? OFFSET ?`,
      [...params, limit, offset]
    );
    res.json({ items: await withTags(rows), total });
  } catch (e) { next(e); }
};

export const get = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const [rows] = await pool.execute<RowDataPacket[]>(
      "SELECT p.*, p.related AS related_raw FROM posts p WHERE p.slug = ? AND p.status = 'published'",
      [req.params.slug as string]
    );
    if (!rows.length) return res.status(404).json({ error: 'Post not found' });
    const { related_raw, related, ...post } = rows[0];
    const [withT] = await withTags([post]);
    const ref = typeof related === 'string' ? JSON.parse(related) : related || [];
    let relatedPosts: unknown[] = [];
    if (ref.length) {
      const [rr] = await pool.query<RowDataPacket[]>(
        `SELECT ${BRIEF} FROM posts p WHERE p.status = 'published' AND (p.slug IN (?) OR p.id IN (?))`,
        [ref, ref]
      );
      relatedPosts = await withTags(rr);
    }
    res.json({ ...withT, related: relatedPosts });
  } catch (e) { next(e); }
};
