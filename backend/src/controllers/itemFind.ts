import type { NextFunction, Request, RequestHandler, Response } from 'express';
import type { RowDataPacket } from 'mysql2';
import { AI_SEARCH } from '~/config/aiSearch';
import type { Kind } from '~/services/itemCorpus';
import { findItems } from '~/services/itemSearch';
import { logQuery, needSearchEnabled } from '~/services/needSearch';
import { clientIp, isRateLimited } from '~/services/rateLimit';

interface Options {
  kind: Kind;
  group?: (req: Request) => string;
  hydrate: (ids: string[]) => Promise<Map<string, RowDataPacket | Record<string, unknown>>>;
}

export const findHandler =
  ({ kind, group = () => '', hydrate }: Options): RequestHandler =>
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      if (!needSearchEnabled()) return res.status(503).json({ error: 'Tìm thông minh chưa bật' });
      const q = String(req.query.q ?? '').trim();
      if (q.length < AI_SEARCH.queryMin || q.length > AI_SEARCH.queryMax) {
        return res.status(400).json({ error: `Câu tìm dài ${AI_SEARCH.queryMin} đến ${AI_SEARCH.queryMax} ký tự` });
      }

      const useAi = req.query.mode !== 'retrieve';
      const ip = clientIp(req);
      if (isRateLimited(`find:${useAi}:${ip}`, useAi ? AI_SEARCH.ipLimit : AI_SEARCH.retrieveLimit)) {
        return res.status(429).json({ error: 'Bạn tìm hơi nhanh, thử lại sau ít phút nhé' });
      }
      if (useAi && isRateLimited(`find-day:${ip}`, AI_SEARCH.ipDailyLimit)) {
        return res.status(429).json({ error: 'Hôm nay bạn đã dùng hết lượt tìm với AI, mai quay lại nhé' });
      }

      const result = await findItems(kind, group(req), q, useAi);
      if (useAi) void logQuery(q, result);
      const rows = await hydrate(result.items.map((item) => item.id));
      const items = result.items.flatMap(({ id, reason }) => (rows.has(id) ? [{ ...rows.get(id), reason }] : []));
      res.json({ items, ai: result.ai });
    } catch (e) {
      next(e);
    }
  };
