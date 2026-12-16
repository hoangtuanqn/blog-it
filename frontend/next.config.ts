import path from "node:path";
import type { NextConfig } from "next";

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
      // ảnh bài viết đặt tên theo nội dung, ít đổi: cache 30 ngày, revalidate ngầm
      { source: "/assets/:path*", headers: [{ key: "Cache-Control", value: "public, max-age=2592000, stale-while-revalidate=86400" }] },
    ];
  },
  async rewrites() {
    // same-origin /api so the login cookie is first-party; API_PROXY_URL is baked at build time (VPS backend = localhost:4000)
    return [{ source: "/api/:path*", destination: `${process.env.API_PROXY_URL ?? "http://localhost:4000"}/api/:path*` }];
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
