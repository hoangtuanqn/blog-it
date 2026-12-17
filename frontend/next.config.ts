import path from "node:path";
import type { NextConfig } from "next";

// trang riêng tư/không có nội dung cho người tìm kiếm: giữ noindex (khớp meta robots ở từng page)
const PRIVATE = "admin|dang-nhap|danh-cho-ban|dat-lai-mat-khau|quen-mat-khau|saved|tai-khoan|thong-bao|xac-minh|api";

const nextConfig: NextConfig = {
  // Tailwind v4 qua loader riêng của Turbopack (cấu hình do create-next-app sinh ra)
  turbopack: {
    root: path.resolve(__dirname),
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  compress: true,
  poweredByHeader: false,
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), interest-cohort=()" },
        ],
      },
      { source: `/((?!(?:${PRIVATE})(?:/|$)).*)`, headers: [{ key: "X-Robots-Tag", value: "index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1" }] },
      { source: `/:p(${PRIVATE})`, headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }] },
      { source: `/:p(${PRIVATE})/:rest*`, headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }] },
      // ảnh bài viết đặt tên theo nội dung, ít đổi: cache 30 ngày, revalidate ngầm
      { source: "/assets/:path*", headers: [{ key: "Cache-Control", value: "public, max-age=2592000, stale-while-revalidate=86400" }] },
    ];
  },
  async rewrites() {
    // same-origin /api so the login cookie is first-party; API_PROXY_URL is baked at build time (VPS backend = localhost:4000)
    return [{ source: "/media/:path*", destination: `${process.env.API_PROXY_URL ?? "http://localhost:4000"}/media/:path*` }, { source: "/api/:path*", destination: `${process.env.API_PROXY_URL ?? "http://localhost:4000"}/api/:path*` }];
  },
  async redirects() {
    // URL cũ của bản HTML tĩnh: /uuid-la-gi.html -> /uuid-la-gi
    return [
      { source: "/index.html", destination: "/", permanent: true },
      { source: "/:slug((?!googlead1289df403320e8\\.html).+).html", destination: "/:slug", permanent: true },
    ];
  },
};

export default nextConfig;
