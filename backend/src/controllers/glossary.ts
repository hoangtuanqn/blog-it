import type { NextFunction, Request, Response } from 'express';
import type { RowDataPacket } from 'mysql2';
import pool from '~/db';

export const list = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const [rows] = await pool.execute<RowDataPacket[]>(
      'SELECT slug, term, short_desc FROM glossary_terms ORDER BY term',
    );
    res.json({ items: rows, total: rows.length });
  } catch (e) {
    next(e);
  }
};

export const detail = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const [rows] = await pool.execute<RowDataPacket[]>(
      'SELECT slug, term, short_desc, body_md FROM glossary_terms WHERE slug = ?',
      [req.params.slug],
    );
    if (!rows.length) {
      res.status(404).json({ error: 'Không tìm thấy thuật ngữ' });
      return;
    }
    res.json(rows[0]);
  } catch (e) {
    next(e);
  }
};
