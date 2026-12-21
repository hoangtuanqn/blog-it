# blog-it

Mã nguồn của [tuanitz.com](https://tuanitz.com): blog kỹ thuật tiếng Việt về AI, backend, frontend, bảo mật và sự nghiệp, kèm thư viện AI Templates, Kho repo và phòng luyện phỏng vấn.

## Có gì trong dự án

- **Bài viết:** viết bằng Markdown, lưu trong MySQL. Có chuyên mục, thẻ, chuỗi bài (series), thuật ngữ bấm xem giải nghĩa, bình luận có kiểm duyệt, lưu bài và lịch sử đọc cho người đã đăng nhập.
- **Tìm kiếm:** xếp hạng ở server, tìm được bằng câu hỏi tự nhiên và gõ không dấu; có tìm theo nhu cầu bằng AI cho một số danh sách.
- **AI Templates:** thư viện skill, agent, command, MCP cho Claude Code và các công cụ AI khác.
- **Kho repo:** danh sách repo mã nguồn mở được chọn lọc, có tóm tắt tiếng Việt.
- **Phòng vấn:** ngân hàng câu hỏi phỏng vấn và luyện trả lời có chấm điểm.
- **Dành cho AI agent:** `llms.txt`, `llms-full.txt`, bản Markdown của từng trang và endpoint MCP.
- **Khu quản trị:** soạn bài, quản lý trang tĩnh, bình luận, quảng cáo và thư viện ảnh.

## Công nghệ

| Phần | Dùng |
|---|---|
| Frontend | Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS, TanStack Query, axios, zod |
| Backend | Express 5, TypeScript, MySQL 8 (`mysql2`) |
| Đăng nhập | Google OAuth; gửi thư qua Resend |
| Công cụ | Prettier, ESLint, `node --test` và `tsx --test` |

## Cấu trúc thư mục

```text
backend/    API Express, schema SQL, script nhập dữ liệu và test
frontend/   Giao diện Next.js
media/      Ảnh của bài viết (backend phục vụ ở /media)
```

Bài viết và dữ liệu người dùng nằm trong database, không nằm trong git. Ảnh bài viết nằm ở `media/<slug>/`.

## Chạy ở máy local

Cần Node.js 20 trở lên và MySQL 8.

```bash
# 1. Cài thư viện
npm install
cd backend && npm install && cd ../frontend && npm install && cd ..

# 2. Tạo database rồi nạp schema
mysql -u root -p -e "CREATE DATABASE blog_it CHARACTER SET utf8mb4"
mysql -u root -p blog_it < backend/src/sql/schema.sql

# 3. Cấu hình backend
cp backend/.env.example backend/.env    # điền thông tin MySQL, Google OAuth, Resend

# 4. Chạy
cd backend && npm run dev     # API ở http://localhost:4000
cd frontend && npm run dev    # giao diện ở http://localhost:3000
```

Frontend đọc địa chỉ API từ biến `API_URL` (mặc định `http://localhost:4000`). Biến cho backend xem trong `backend/.env.example`; không commit file `.env`.

## Lệnh hay dùng

```bash
npm run format          # Prettier cho toàn repo (ở thư mục gốc)
npm run format:check

cd backend
npm run typecheck
npm run build           # biên dịch ra dist/
npm run test:search     # xem thêm các lệnh test:* trong package.json

cd frontend
npm run lint
npm run build
```

## Quy ước làm việc

- Toàn bộ code viết bằng TypeScript. Giá trị cấu hình đặt trong `backend/src/config/` và `frontend/src/config/`, không rải `process.env` khắp nơi.
- Gọi API bằng axios, dữ liệu phía client qua TanStack Query.
- Mỗi việc một nhánh `<type>/<mô-tả>`, commit nhỏ, thông điệp `type(scope): subject` bằng tiếng Anh.
- Chạy `npm run format:check` trước khi commit.

## Giấy phép

Chưa khai báo giấy phép. Nội dung bài viết và ảnh thuộc về tác giả.
