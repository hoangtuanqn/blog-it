const hits = new Map<string, number[]>();

export function isRateLimited(key: string, { max, windowMs }: { max: number; windowMs: number }, maxKeys: number) {
  const now = Date.now();
  const recent = (hits.get(key) ?? []).filter((time) => now - time < windowMs);
  recent.push(now);
  hits.set(key, recent);

  if (hits.size > maxKeys) {
    for (const [k, times] of hits) {
      if (!times.some((time) => now - time < windowMs)) hits.delete(k);
    }
  }
  return recent.length > max;
}
