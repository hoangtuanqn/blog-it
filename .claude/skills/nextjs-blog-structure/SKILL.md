---
name: nextjs-blog-structure
description: Use when creating, moving or editing code in this blog's frontend/ (Next.js App Router) or backend/ (Express + MySQL). Quy ước chia thư mục, server/client component, gọi API, SEO metadata, Tailwind, đặt tên file.
---

# Cấu trúc code blog-it (Next.js + Express)

Monorepo đơn giản, 2 app độc lập, không workspace tool:

```
blog-it/
  frontend/   Next.js (App Router, TypeScript, Tailwind) - cổng 3000
  backend/    Express + mysql2 - cổng 4000
```

## Frontend (`frontend/`)

```
src/
  app/                      chỉ routing + metadata, mỏng
    layout.tsx              <html>, font, ThemeScript, Header, Footer
    page.tsx                trang chủ
    [slug]/page.tsx         bài viết (URL gốc: /uuid-la-gi)
    category/[slug]/page.tsx
    topics/page.tsx  series/page.tsx  saved/page.tsx  about/page.tsx
    not-found.tsx           404
    sitemap.xml/  sitemaps/[name]/  robots.txt/  feed.xml/route.ts
  components/
    layout/                 Header, Footer, MobileNav, ThemeToggle
    post/                   PostCard, PostBody, Toc, ShareBar ...
    ui/                     nút, badge, input dùng lại nhiều nơi
  lib/
    api.ts                  MỌI lời gọi tới backend nằm ở đây (fetch có kiểu)
    types.ts                Post, Tag, Category
    seo.ts                  hàm dựng metadata / JSON-LD
  styles/globals.css        Tailwind + biến màu (light/dark)
public/                     ảnh, favicon (chép từ assets/ cũ)
```

Quy tắc:
1. **Server Component là mặc định.** Chỉ thêm `'use client'` ở file lá cần state/event/localStorage/`window` (ThemeToggle, SearchBox, nút Lưu bài). Không đặt `'use client'` ở page hoặc layout.
2. **Fetch dữ liệu trong Server Component** qua `lib/api.ts`, không `useEffect` + fetch. URL backend lấy từ `process.env.API_URL` (server-only, không prefix `NEXT_PUBLIC_`). Trình duyệt không gọi thẳng backend.
3. **Next 15+: `params` và `searchParams` là Promise** -> `const { slug } = await params`. Page động phải có `generateMetadata` và gọi `notFound()` khi API trả 404.
4. **SEO**: title/description/canonical/OG qua `generateMetadata` (không viết `<head>` tay). JSON-LD đặt trong `<script type="application/ld+json">` ở page bài viết. Mỗi trang có đúng 1 `<h1>`.
5. **Ảnh** dùng `next/image` (có `width/height` hoặc `fill` + `sizes`), alt tiếng Việt có nghĩa. Ảnh nằm trong `public/`.
6. **Style**: Tailwind class, màu qua biến CSS ở `globals.css` (`bg-bg`, `text-fg`, `border-line`, `bg-card`...) để dark mode chỉ đổi biến. Không CSS inline dài, không thêm thư viện UI.
7. **Link nội bộ** dùng `next/link`; link ngoài có `rel="noopener noreferrer"`.
8. **Đặt tên**: component `PascalCase.tsx`, hook/util `camelCase.ts`, thư mục route `kebab-case`. Một component một file, export default cho page/layout, named export cho phần còn lại.
9. Component dùng ở >1 trang -> `components/`; chỉ dùng trong 1 route -> để cạnh route đó (`app/x/_components/`).
10. Không tạo wrapper/abstraction "cho sau này". Thêm khi có chỗ dùng thứ hai.
11. Redirect URL cũ `/:slug.html` -> `/:slug` trong `next.config` (`redirects`).
12. Tách markdown -> HTML bằng thư viện (`marked` hoặc `react-markdown`) ở server, KHÔNG dangerouslySetInnerHTML với nội dung chưa qua sanitize.

## Backend (`backend/`)

Toàn bộ dự án viết bằng TypeScript (strict), không thêm file `.js`. Dev: `npm run dev` (tsx watch). Build: `npm run build` ra `dist/`, chạy `npm start`. Kiểm kiểu: `npm run typecheck`.

```
src/
  index.ts          khởi động server (đọc .env, listen)
  app.ts            tạo express app, cors, json, mount routes, error handler
  db.ts             mysql2 pool (promise) - một nơi duy nhất
  routes/           posts.ts, tags.ts  (chỉ khai báo route)
  controllers/      xử lý request -> gọi SQL -> trả JSON
  sql/schema.sql    CREATE TABLE
scripts/
.env  .env.example
```

Quy tắc:
1. Cấu hình chỉ qua `.env` (`PORT, DB_HOST, DB_PORT, DB_USER, DB_PASSWORD, DB_NAME, CORS_ORIGIN`). `.env` không commit, có `.env.example`.
2. SQL luôn dùng placeholder `?` (`pool.execute(sql, params)`), không nối chuỗi.
3. Response JSON gọn: danh sách `{ items, total }`, chi tiết là object, lỗi `{ error: "message" }` kèm status đúng (404, 400, 500).
4. API công khai chỉ trả bài `status = 'published'`.
5. Endpoint: `GET /api/posts` (`?category=&tag=&q=&limit=&offset=`), `GET /api/posts/:slug`, `GET /api/tags`, `GET /api/health`.
6. Bài lưu `content_md` (markdown); backend không render HTML, frontend làm việc đó.

## Kiểm tra trước khi báo xong
- `cd frontend && npx tsc --noEmit && npm run build`
- `cd backend && npm run typecheck && npm run build`
- Mở thử `/`, một bài, một category và 404 để chắc không lỗi hydration/console.
