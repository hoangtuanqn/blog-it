import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { ImageResponse } from 'next/og';
import type { ReactNode } from 'react';
import { IMAGES, SITE_DOMAIN } from '@/config/site';

const FONT_CSS = 'https://fonts.googleapis.com/css2?family=Be+Vietnam+Pro:wght@';
const CACHE = { next: { revalidate: 86400 } };
const MUTED = '#9fc4ce';

// next/font chỉ cho woff2, trình vẽ ảnh cần TTF; Google Fonts trả TTF khi request không kèm user agent trình duyệt
async function font(weight: 500 | 800) {
  const css = await (await fetch(FONT_CSS + weight, CACHE)).text();
  const url = /src: url\((\S+?)\)/.exec(css)?.[1];
  if (!url) throw new Error('không thấy file font');
  return { name: 'Be Vietnam Pro', weight, data: await (await fetch(url, CACHE)).arrayBuffer() };
}

/** Khung chung của ảnh chia sẻ Kho repo: logo góc trái, nội dung ở giữa. Không ghi số dễ thay đổi. */
export async function coverImage(children: ReactNode) {
  // thiếu font thì vẫn phải ra ảnh, dùng font mặc định
  const fonts = await Promise.all([font(500), font(800)]).catch(() => undefined);
  const logo = await readFile(path.join(process.cwd(), 'public', IMAGES.logoDark), 'base64');
  return new ImageResponse(
    <div
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '110px 64px 90px',
        background: '#063a4a',
        color: '#fff',
        fontFamily: 'Be Vietnam Pro',
        fontWeight: 500,
        textAlign: 'center',
      }}
    >
      {/* eslint-disable-next-line @next/next/no-img-element -- ảnh được vẽ vào PNG, không phải trang web */}
      <img
        src={`data:image/png;base64,${logo}`}
        alt=""
        height={56}
        style={{ position: 'absolute', top: 40, left: 48 }}
      />
      {children}
      <div style={{ position: 'absolute', bottom: 36, fontSize: 28, color: MUTED }}>{`${SITE_DOMAIN}/kho-repo`}</div>
    </div>,
    // khớp kích thước khai trong pageMetadata
    { width: 1200, height: 630, fonts },
  );
}
