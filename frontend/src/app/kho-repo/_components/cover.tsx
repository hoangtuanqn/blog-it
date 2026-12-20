import { createHash } from 'node:crypto';
import { mkdir, readFile, rename, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { ImageResponse } from 'next/og';
import type { CSSProperties } from 'react';
import sharp from 'sharp';

// Nền vẽ tay (logo, khung, gạch chân, tia sáng) xuất sẵn từ .claude/skills/repo-add/covers/repo.js ở khổ 1280x672.
// Công cụ vẽ thu bản vẽ còn 90% và chừa lề, nên chữ và ảnh ghép thêm phải đổi theo cùng công thức.
const OUTPUT = { width: 1200, height: 630 };
const SHRINK = OUTPUT.width / 1280;
const size = (value: number) => value * 0.9 * SHRINK;
const x = (value: number) => (64 + value * 0.9) * SHRINK;
const y = (value: number) => (33.6 + value * 0.9) * SHRINK;
const FONT_CSS = 'https://fonts.googleapis.com/css2?family=Patrick+Hand';
const CACHE = { next: { revalidate: 86400 } };

// next/font chỉ cho woff2, trình vẽ ảnh cần TTF; Google Fonts trả TTF khi request không kèm user agent trình duyệt
async function font() {
  const css = await (await fetch(FONT_CSS, CACHE)).text();
  const url = /src: url\((\S+?)\)/.exec(css)?.[1];
  if (!url) throw new Error('không thấy file font');
  return { name: 'Patrick Hand', data: await (await fetch(url, CACHE)).arrayBuffer() };
}

const box = (left: number, top: number, width: number, height: number): CSSProperties => ({
  position: 'absolute',
  display: 'flex',
  left: x(left),
  top: y(top),
  width: size(width),
  height: size(height),
  alignItems: 'center',
});

// icon: các nét vẽ trong khung 100x100, dùng thay ảnh đại diện cho mục không có tác giả GitHub
type Cover = { slug: string; owner: string; name: string; category: string; summary: string; icon?: string[] };

export const coverSummary = (text: string) =>
  text.length > 130 ? `${text.slice(0, text.lastIndexOf(' ', 130))}…` : text;

// vẽ xong thì lưu lại; đổi cách ghép chữ thì tăng số này để vẽ lại hết
const COVER_VERSION = 1;
const CACHE_DIR = path.join(process.cwd(), '.og-cache');
const HEADERS = { 'Content-Type': 'image/webp', 'Cache-Control': 'public, max-age=86400' };

// ảnh đại diện lỗi thì dùng chữ cái đầu, không để hỏng cả ảnh bìa
async function fetchAvatar(owner: string) {
  try {
    const res = await fetch(`https://github.com/${owner}.png?size=200`, {
      ...CACHE,
      signal: AbortSignal.timeout(5000),
    });
    const type = res.headers.get('content-type') ?? '';
    if (!res.ok || !/image\/(png|jpeg|gif)/.test(type)) return '';
    return `data:${type};base64,${Buffer.from(await res.arrayBuffer()).toString('base64')}`;
  } catch {
    return '';
  }
}

export async function repoCover({ slug, owner, name, category, summary, icon }: Cover) {
  const frame = await readFile(path.join(process.cwd(), 'public', 'kho-repo-frame.png'), 'base64');
  // tên file đổi theo nội dung, nên sửa tóm tắt hay nhóm là có ảnh mới
  const key = createHash('sha1')
    .update(JSON.stringify([COVER_VERSION, owner, name, category, summary, frame]))
    .digest('hex')
    .slice(0, 12);
  const file = path.join(CACHE_DIR, `${slug}-${key}.webp`);
  const saved = await readFile(file).catch(() => null);
  if (saved) return new Response(new Uint8Array(saved), { headers: HEADERS });

  // thiếu font thì vẫn phải ra ảnh, dùng font mặc định
  const [fonts, avatar] = await Promise.all([
    font()
      .then((loaded) => [loaded])
      .catch(() => undefined),
    icon ? '' : fetchAvatar(owner),
  ]);
  const short = name.length <= 10;
  const nameSize = short ? 150 : name.length <= 16 ? 108 : name.length <= 24 ? 76 : 52;
  const image = new ImageResponse(
    <div style={{ display: 'flex', position: 'relative', ...OUTPUT, color: '#f2fbfa', fontFamily: 'Patrick Hand' }}>
      {/* eslint-disable-next-line @next/next/no-img-element -- ảnh được vẽ vào PNG, không phải trang web */}
      <img src={`data:image/png;base64,${frame}`} alt="" {...OUTPUT} />
      <div style={{ ...box(792, 52, 420, 62), justifyContent: 'center', fontSize: size(34), color: '#fbbf24' }}>
        {category}
      </div>
      <div style={{ ...box(70, 160, 740, 64), fontSize: size(54), color: '#d3f0f5' }}>{`${owner} /`}</div>
      <div style={{ ...box(70, 220, 740, 150), fontSize: size(nameSize), lineHeight: 1.1, color: '#fbbf24' }}>
        {/* khoảng trắng rộng 0 để tên dài xuống dòng ở dấu gạch, không đứt giữa chữ */}
        <div style={{ wordBreak: 'break-word' }}>{name.replace(/[-_.]/g, '$&\u200b')}</div>
      </div>
      {/* tên dài thì mũi tên đè lên chữ nên bỏ */}
      {short ? (
        <svg
          width={size(200)}
          height={size(80)}
          viewBox="630 200 200 80"
          style={{ position: 'absolute', left: x(630), top: y(200) }}
          fill="none"
          stroke="#f2fbfa"
          strokeWidth="4"
          strokeLinecap="round"
        >
          <path d="M640 236C700 205 760 205 824 264M799 259L824 264L816 240" />
        </svg>
      ) : null}
      <div
        style={{
          ...box(875, 165, 230, 230),
          justifyContent: 'center',
          transform: 'rotate(4deg)',
          borderRadius: size(24),
          overflow: 'hidden',
          color: '#063a4a',
          fontSize: size(140),
        }}
      >
        {icon ? (
          <svg
            width={size(170)}
            height={size(170)}
            viewBox="0 0 100 100"
            fill="none"
            stroke="#063a4a"
            strokeWidth="5"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            {icon.map((d) => (
              <path key={d} d={d} />
            ))}
          </svg>
        ) : avatar ? (
          // eslint-disable-next-line @next/next/no-img-element -- ảnh được vẽ vào PNG, không phải trang web
          <img src={avatar} alt="" width={size(230)} height={size(230)} />
        ) : (
          owner[0].toUpperCase()
        )}
      </div>
      <div style={{ ...box(110, 468, 1060, 140), justifyContent: 'center' }}>
        <div style={{ fontSize: size(40), lineHeight: 1.35, textAlign: 'center' }}>{summary}</div>
      </div>
    </div>,
    { ...OUTPUT, fonts },
  );
  // ImageResponse chỉ xuất được PNG
  const webp = await sharp(await image.arrayBuffer())
    .webp({ quality: 85 })
    .toBuffer();
  // thiếu font hay ảnh đại diện thì không lưu, lần sau vẽ lại cho đủ
  if (fonts && (icon || avatar)) {
    await mkdir(CACHE_DIR, { recursive: true })
      .then(() => writeFile(`${file}.tmp`, webp))
      .then(() => rename(`${file}.tmp`, file))
      .catch((error: Error) => console.error('[og] không lưu được ảnh bìa', error.message));
  }
  return new Response(new Uint8Array(webp), { headers: HEADERS });
}
