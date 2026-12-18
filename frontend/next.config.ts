import path from 'node:path';
import type { NextConfig } from 'next';
import { API_PROXY_URL } from './src/config/env';

// trang riêng tư/không có nội dung cho người tìm kiếm: giữ noindex (khớp meta robots ở từng page)
const PRIVATE =
  'admin|dang-nhap|danh-cho-ban|dat-lai-mat-khau|quen-mat-khau|saved|tai-khoan|thong-bao|xac-minh|oauth|api';

const nextConfig: NextConfig = {
  turbopack: {
    root: path.resolve(__dirname),
    rules: {
      '*.css': {
        loaders: ['@tailwindcss/turbopack'],
        as: '*.css',
      },
    },
  },
  compress: true,
  poweredByHeader: false,
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
          { key: 'Permissions-Policy', value: 'camera=(), microphone=(self), geolocation=(), interest-cohort=()' },
        ],
      },
      {
        source: `/((?!(?:${PRIVATE})(?:/|$)).*)`,
        headers: [
          {
            key: 'X-Robots-Tag',
            value: 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1',
          },
        ],
      },
      { source: `/:p(${PRIVATE})`, headers: [{ key: 'X-Robots-Tag', value: 'noindex, nofollow' }] },
      { source: `/:p(${PRIVATE})/:rest*`, headers: [{ key: 'X-Robots-Tag', value: 'noindex, nofollow' }] },
      {
        source: '/',
        headers: [
          {
            key: 'Link',
            value:
              '</.well-known/api-catalog>; rel="api-catalog", </openapi.json>; rel="service-desc"; type="application/vnd.oai.openapi+json", </llms.txt>; rel="service-doc"; type="text/plain", </api/health>; rel="status"',
          },
        ],
      },
      { source: '/.well-known/api-catalog', headers: [{ key: 'Content-Type', value: 'application/linkset+json' }] },
      {
        source: '/.well-known/oauth-authorization-server',
        headers: [
          { key: 'Content-Type', value: 'application/json' },
          { key: 'Access-Control-Allow-Origin', value: '*' },
        ],
      },
      {
        source: '/.well-known/oauth-protected-resource',
        headers: [
          { key: 'Content-Type', value: 'application/json' },
          { key: 'Access-Control-Allow-Origin', value: '*' },
        ],
      },
      { source: '/auth.md', headers: [{ key: 'Content-Type', value: 'text/markdown; charset=utf-8' }] },
      { source: '/.well-known/mcp/server-card.json', headers: [{ key: 'Access-Control-Allow-Origin', value: '*' }] },
      { source: '/.well-known/agent-skills/index.json', headers: [{ key: 'Access-Control-Allow-Origin', value: '*' }] },
      { source: '/.well-known/ai-catalog.json', headers: [{ key: 'Access-Control-Allow-Origin', value: '*' }] },
      {
        source: '/assets/:path*',
        headers: [{ key: 'Cache-Control', value: 'public, max-age=2592000, stale-while-revalidate=86400' }],
      },
    ];
  },
  async rewrites() {
    const markdown = [{ type: 'header' as const, key: 'accept', value: '(.*)text/markdown(.*)' }];
    return {
      beforeFiles: [
        { source: '/', has: markdown, destination: '/md' },
        { source: '/:slug((?!api|md|assets|media|phong-van|_next)[^/.]+)', has: markdown, destination: '/md/:slug' },
      ],
      afterFiles: [
        { source: '/media/:path*', destination: `${API_PROXY_URL}/media/:path*` },
        { source: '/api/:path*', destination: `${API_PROXY_URL}/api/:path*` },
      ],
      fallback: [],
    };
  },
  async redirects() {
    return [
      // gộp www về một tên miền để Google không thấy hai bản của cùng một trang
      {
        source: '/:path*',
        has: [{ type: 'host', value: 'www.tuanitz.com' }],
        destination: 'https://tuanitz.com/:path*',
        permanent: true,
      },
      { source: '/index.html', destination: '/', permanent: true },
      { source: '/:slug((?!googlead1289df403320e8\\.html).+).html', destination: '/:slug', permanent: true },
    ];
  },
};

export default nextConfig;
