import { ImageResponse } from 'next/og';
import type { ReactNode } from 'react';
import { SITE_NAME } from '@/config/site';

const FONT_CSS = 'https://fonts.googleapis.com/css2?family=Be+Vietnam+Pro:wght@';
const CACHE = { next: { revalidate: 86400 } };

// next/font chỉ cho woff2, trình vẽ ảnh cần TTF; Google Fonts trả TTF khi request không kèm user agent trình duyệt
async function font(weight: 500 | 800) {
  const css = await (await fetch(FONT_CSS + weight, CACHE)).text();
  const url = /src: url\((\S+?)\)/.exec(css)?.[1];
  if (!url) throw new Error('không thấy file font');
  return { name: 'Be Vietnam Pro', weight, data: await (await fetch(url, CACHE)).arrayBuffer() };
}

/** Khung chung của ảnh chia sẻ Kho repo. */
export async function coverImage(children: ReactNode) {
  // thiếu font thì vẫn phải ra ảnh, dùng font mặc định
  const fonts = await Promise.all([font(500), font(800)]).catch(() => undefined);
  return new ImageResponse(
    <div
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        padding: '56px 64px',
        background: 'linear-gradient(135deg, #063a4a 0%, #0e7490 100%)',
        color: '#fff',
        fontFamily: 'Be Vietnam Pro',
        fontWeight: 500,
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 30, fontWeight: 800 }}>
        <span>{SITE_NAME}</span>
        <span style={{ color: '#fbbf24' }}>Kho repo GitHub</span>
      </div>
      {children}
    </div>,
    // khớp kích thước khai trong pageMetadata
    { width: 1200, height: 630, fonts },
  );
}

export function Chip({ children }: { children: ReactNode }) {
  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: 12,
        padding: '10px 26px',
        borderRadius: 999,
        border: '2px solid rgba(255,255,255,0.35)',
        fontSize: 30,
      }}
    >
      {children}
    </div>
  );
}

export function Star() {
  return (
    <svg width="32" height="32" viewBox="0 0 24 24" fill="#fbbf24">
      <path d="M12 3.5l2.5 5.3 5.7.8-4.1 4.1 1 5.8-5.1-2.8-5.1 2.8 1-5.8-4.1-4.1 5.7-.8z" />
    </svg>
  );
}
