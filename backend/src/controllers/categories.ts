import type { NextFunction, Request, Response } from 'express';
import type { RowDataPacket } from 'mysql2';
import pool from '~/db';

export const list = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const [rows] = await pool.execute<RowDataPacket[]>(
      `SELECT category AS name, COUNT(*) AS count FROM posts
       WHERE status = 'published' AND category <> ''
       GROUP BY category ORDER BY count DESC, name`,
    );
    res.json({ items: rows, total: rows.length });
  } catch (e) {
    next(e);
  }
};
