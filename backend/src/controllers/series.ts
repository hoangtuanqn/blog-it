import type { NextFunction, Request, Response } from 'express';
import type { RowDataPacket } from 'mysql2';
import pool from '~/db';
import { BRIEF, withTags } from '~/controllers/posts';

export const list = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const [rows] = await pool.query<RowDataPacket[]>(`
      SELECT
        s.id,
        s.slug,
        s.title,
        s.description,
        s.thumbnail,
        s.planned_count,
        s.created_at,
        s.updated_at,
        COUNT(p.id) AS post_count,
        (
          SELECT p2.slug
          FROM series_posts sp2
          JOIN posts p2 ON p2.id = sp2.post_id AND p2.status = 'published'
          WHERE sp2.series_id = s.id
          ORDER BY sp2.position ASC
          LIMIT 1
        ) AS first_post_slug
      FROM series s
      LEFT JOIN series_posts sp ON sp.series_id = s.id
      LEFT JOIN posts p ON p.id = sp.post_id AND p.status = 'published'
      GROUP BY s.id
      HAVING COUNT(p.id) > 0
      ORDER BY s.updated_at DESC, s.id DESC
    `);

    const items = rows.map((row) => ({
      ...row,
      post_count: Number(row.post_count) || 0,
      planned_count: Number(row.planned_count) || 0,
    }));
    res.json({ items });
  } catch (e) {
    next(e);
  }
};

export const get = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const slug = String(req.params.slug ?? '');
    const [rows] = await pool.execute<RowDataPacket[]>(
      'SELECT id, slug, title, description, thumbnail, planned_count, created_at, updated_at FROM series WHERE slug = ?',
      [slug],
    );
    if (!rows.length) return res.status(404).json({ error: 'Series not found' });

    const series = rows[0];
    const [postRows] = await pool.execute<RowDataPacket[]>(
      `SELECT ${BRIEF}, sp.position
       FROM series_posts sp
       JOIN posts p ON p.id = sp.post_id AND p.status = 'published'
       WHERE sp.series_id = ?
       ORDER BY sp.position ASC`,
      [series.id],
    );

    res.json({
      ...series,
      planned_count: Number(series.planned_count) || 0,
      posts: await withTags(postRows),
    });
  } catch (e) {
    next(e);
  }
};

export async function getSeriesForPost(postId: string) {
  const [rows] = await pool.execute<RowDataPacket[]>(
    `SELECT s.id, s.slug, s.title, s.planned_count, sp.position
     FROM series_posts sp
     JOIN series s ON s.id = sp.series_id
     WHERE sp.post_id = ?
     LIMIT 1`,
    [postId],
  );
  if (!rows.length) return null;

  const current = rows[0];
  const [postRows] = await pool.execute<RowDataPacket[]>(
    `SELECT p.slug, p.title, sp.position
     FROM series_posts sp
     JOIN posts p ON p.id = sp.post_id AND p.status = 'published'
     WHERE sp.series_id = ?
     ORDER BY sp.position ASC`,
    [current.id],
  );

  return {
    slug: String(current.slug),
    title: String(current.title),
    planned_count: Number(current.planned_count) || 0,
    position: Number(current.position) || 1,
    posts: postRows.map((row) => ({
      slug: String(row.slug),
      title: String(row.title),
      position: Number(row.position) || 1,
    })),
  };
}
