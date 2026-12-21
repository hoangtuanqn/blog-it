import { env } from '~/config/env';

const ENDPOINT = 'https://api.indexnow.org/indexnow';

/** Fire-and-forget: tells Bing/Copilot that these post slugs are new or changed. Never throws. */
export function pingIndexNow(slugs: string[]): void {
  if (!env.indexNowKey || !env.isProduction || !slugs.length) return;
  const base = env.siteUrl.replace(/\/$/, '');
  const body = {
    host: new URL(base).host,
    key: env.indexNowKey,
    keyLocation: `${base}/${env.indexNowKey}.txt`,
    urlList: slugs.map((slug) => `${base}/${slug}`),
  };
  fetch(ENDPOINT, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(5000),
  })
    .then((res) => {
      if (!res.ok) console.warn(`IndexNow ping failed: HTTP ${res.status}`);
    })
    .catch((error: Error) => console.warn(`IndexNow ping failed: ${error.message}`));
}
