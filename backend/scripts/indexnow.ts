// Báo cho Bing và các máy tìm kiếm dùng IndexNow (Google không dùng). Chạy sau khi deploy hoặc đăng bài.
const SITE = 'https://tuanitz.com';
// khóa công khai, khớp tên file trong frontend/public
const KEY = 'c4c6a683cf845f17343ef20e43aa77cc';
const BATCH = 10_000;

async function locations(url: string): Promise<string[]> {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`${url}: ${res.status}`);
  const xml = await res.text();
  const found = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => match[1]);
  if (!xml.includes('<sitemapindex')) return found;
  return (await Promise.all(found.map(locations))).flat();
}

async function main() {
  const urlList = (
    await Promise.all(['/sitemap.xml', '/phong-van/sitemap.xml'].map((path) => locations(SITE + path)))
  ).flat();
  for (let start = 0; start < urlList.length; start += BATCH) {
    const res = await fetch('https://api.indexnow.org/indexnow', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json; charset=utf-8' },
      body: JSON.stringify({ host: new URL(SITE).host, key: KEY, urlList: urlList.slice(start, start + BATCH) }),
    });
    console.log(res.status, Math.min(start + BATCH, urlList.length), '/', urlList.length);
    if (!res.ok) process.exitCode = 1;
  }
}

void main();
