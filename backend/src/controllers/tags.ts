import type { NextFunction, Request, Response } from 'express';
import type { RowDataPacket } from 'mysql2';
import pool from '~/db';

export const list = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const [rows] = await pool.execute<RowDataPacket[]>(
      `SELECT t.tag AS name, COUNT(*) AS count FROM post_tags t
       JOIN posts p ON p.id = t.post_id AND p.status = 'published'
       GROUP BY t.tag ORDER BY count DESC, name`,
    );
    res.json({ items: rows, total: rows.length });
  } catch (e) {
    next(e);
  }
};
