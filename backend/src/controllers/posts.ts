import type { NextFunction, Request, Response } from 'express';
import type { RowDataPacket } from 'mysql2';
import pool from '~/db';
import { AI_SEARCH } from '~/config/aiSearch';
import { PAGINATION } from '~/config/constants';
import { adCount, pickAds, type Ad } from '~/services/ads';
import { findByNeed, logQuery, needSearchEnabled } from '~/services/needSearch';
import { rankPosts } from '~/services/postSearch';
import { clientIp, isRateLimited } from '~/services/rateLimit';
import { searchDocs } from '~/services/searchIndex';
import { getSeriesForPost } from '~/controllers/series';

export const BRIEF =
  'p.id, p.slug, p.title, p.meta_description, p.lede, p.category, p.read_minutes, p.thumbnail, p.author, p.created_at, p.updated_at';

export function clampLimit(value: unknown, fallback: number, max: number) {
  return Math.min(Math.max(parseInt(String(value)) || fallback, 1), max);
}

export async function withTags<T extends RowDataPacket>(rows: T[]) {
  if (!rows.length) return rows;

  const ids = rows.map((row) => row.id);
  const [tagRows] = await pool.query<RowDataPacket[]>(
    'SELECT post_id, tag FROM post_tags WHERE post_id IN (?) ORDER BY tag',
    [ids],
  );
  return rows.map((row) => ({
    ...row,
    tags: tagRows.filter((tagRow) => tagRow.post_id === row.id).map((tagRow) => tagRow.tag),
  }));
}

async function search(q: string, where: string, params: (string | number)[], limit: number, offset: number) {
  const [allowedRows] = await pool.execute<RowDataPacket[]>(
    `SELECT p.id FROM posts p ${where} ORDER BY p.created_at DESC`,
    params,
  );
  const docs = await searchDocs();
  const allowed = allowedRows.flatMap((row) => docs.get(row.id) ?? []);
  const ranked = rankPosts(allowed, q);
  const ids = ranked.slice(offset, offset + limit);
  if (!ids.length) return { items: [], total: ranked.length };

  const [rows] = await pool.query<RowDataPacket[]>(`SELECT ${BRIEF} FROM posts p WHERE p.id IN (?)`, [ids]);
  const byId = new Map(rows.map((row) => [row.id, row]));
  const items = await withTags(ids.flatMap((id) => byId.get(id) ?? []));
  return { items, total: ranked.length };
}

export const list = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { category, tag, q } = req.query as Record<string, string | undefined>;
    const limit = clampLimit(req.query.limit, PAGINATION.postsDefault, PAGINATION.postsMax);
    const offset = Math.max(parseInt(String(req.query.offset)) || 0, 0);

    let where = "WHERE p.status = 'published'";
    const params: (string | number)[] = [];
    if (category) {
      where += ' AND p.category = ?';
      params.push(category);
    }
    if (tag) {
      where += ' AND EXISTS (SELECT 1 FROM post_tags t WHERE t.post_id = p.id AND t.tag = ?)';
      params.push(tag);
    }

    if (q) return res.json(await search(String(q), where, params, limit, offset));

    const [[{ total }]] = await pool.execute<RowDataPacket[]>(`SELECT COUNT(*) AS total FROM posts p ${where}`, params);
    const [rows] = await pool.query<RowDataPacket[]>(
      `SELECT ${BRIEF} FROM posts p ${where} ORDER BY p.created_at DESC LIMIT ? OFFSET ?`,
      [...params, limit, offset],
    );
    res.json({ items: await withTags(rows), total });
  } catch (e) {
    next(e);
  }
};

export const find = async (req: Request, res: Response, next: NextFunction) => {
  try {
    if (!needSearchEnabled()) return res.status(503).json({ error: 'Tìm theo vấn đề chưa bật' });
    const q = String(req.query.q ?? '').trim();
    if (q.length < AI_SEARCH.queryMin || q.length > AI_SEARCH.queryMax) {
      return res.status(400).json({ error: `Câu tìm dài ${AI_SEARCH.queryMin} đến ${AI_SEARCH.queryMax} ký tự` });
    }
    const useAi = req.query.mode !== 'retrieve';
    const limit = useAi ? AI_SEARCH.ipLimit : AI_SEARCH.retrieveLimit;
    if (isRateLimited(`find:${useAi}:${clientIp(req)}`, limit)) {
      return res.status(429).json({ error: 'Bạn tìm hơi nhanh, thử lại sau ít phút nhé' });
    }

    if (useAi && isRateLimited(`find-day:${clientIp(req)}`, AI_SEARCH.ipDailyLimit)) {
      return res.status(429).json({ error: 'Hôm nay bạn đã dùng hết lượt tìm với AI, mai quay lại nhé' });
    }

    const result = await findByNeed(q, useAi);
    if (useAi) void logQuery(q, result);
    if (!result.items.length) return res.json({ items: [], ai: result.ai });

    const ids = result.items.map((item) => item.id);
    const [rows] = await pool.query<RowDataPacket[]>(`SELECT ${BRIEF} FROM posts p WHERE p.id IN (?)`, [ids]);
    const byId = new Map((await withTags(rows)).map((row) => [row.id, row]));
    const items = result.items.flatMap(({ id, reason, heading }) => {
      const post = byId.get(id);
      return post ? [{ ...post, reason, heading }] : [];
    });
    res.json({ items, ai: result.ai });
  } catch (e) {
    next(e);
  }
};

export const get = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const [rows] = await pool.execute<RowDataPacket[]>(
      "SELECT p.*, p.related AS related_raw FROM posts p WHERE p.slug = ? AND p.status = 'published'",
      [req.params.slug as string],
    );
    if (!rows.length) return res.status(404).json({ error: 'Post not found' });

    const { related_raw, related, ...post } = rows[0];
    const [postWithTags] = await withTags([post]);
    const refs = typeof related === 'string' ? JSON.parse(related) : related || [];

    let relatedPosts: unknown[] = [];
    if (refs.length) {
      const [relatedRows] = await pool.query<RowDataPacket[]>(
        `SELECT ${BRIEF} FROM posts p WHERE p.status = 'published' AND (p.slug IN (?) OR p.id IN (?))`,
        [refs, refs],
      );
      relatedPosts = await withTags(relatedRows);
    }
    const [ads] = await pool.query<(Ad & RowDataPacket)[]>(
      'SELECT id, title, link, image, image_wide, keywords FROM ads WHERE active = 1 ORDER BY id',
    );
    const topics = [...((postWithTags as RowDataPacket).tags ?? []), post.category];
    const picked = pickAds(ads, topics, post.slug, adCount(post.content_md ?? ''));
    const series = await getSeriesForPost(String(post.id));
    res.json({ ...postWithTags, related: relatedPosts, ads: picked, series });
  } catch (e) {
    next(e);
  }
};
