import type { NextFunction, Request, Response } from 'express';
import type { RowDataPacket } from 'mysql2';
import db from '~/db';

/** Cột `vip` cho truy vấn có bảng users: người đã mua và còn hạn, để vẽ khung avatar. */
export const vipColumn = (userId: string) =>
  `EXISTS(SELECT 1 FROM orders WHERE orders.user_id = ${userId} AND orders.expires_at > NOW()) AS vip`;

export async function vipUntil(userId: number): Promise<Date | null> {
  const [[row]] = await db.execute<RowDataPacket[]>(
    'SELECT MAX(expires_at) AS until FROM orders WHERE user_id = ? AND expires_at > NOW()',
    [userId],
  );
  return row.until;
}

export async function loadVip(req: Request, res: Response, next: NextFunction) {
  try {
    req.vip = Boolean(req.user && (req.user.isAdmin || (await vipUntil(req.user.id))));
    next();
  } catch (err) {
    next(err);
  }
}
