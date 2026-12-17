import type { Request } from 'express';
import { RATE_LIMIT_MAX_KEYS } from '~/config/constants';

interface Limit {
  max: number;
  windowMs: number;
}

const hits = new Map<string, number[]>();

export function isRateLimited(key: string, { max, windowMs }: Limit) {
  const now = Date.now();
  const recent = (hits.get(key) || []).filter((time) => now - time < windowMs);
  recent.push(now);
  hits.set(key, recent);

  if (hits.size > RATE_LIMIT_MAX_KEYS) evictIdleKeys(now, windowMs);
  return recent.length > max;
}

function evictIdleKeys(now: number, windowMs: number) {
  for (const [key, times] of hits) {
    if (!times.some((time) => now - time < windowMs)) hits.delete(key);
  }
}

export const clientIp = (req: Request) => String(req.headers['x-real-ip'] || req.ip || '');
