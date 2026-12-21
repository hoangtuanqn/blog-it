---
name: smart-search
description: Quy trình tìm kiếm thông minh (tìm theo nhu cầu, có AI) của blog tuanitz.com. Dùng khi thêm tìm thông minh cho một danh sách mới (bài viết, Kho repo, AI Templates, mục khác), sửa cách xếp hạng, đổi giới hạn chi phí, hoặc deploy phần này.
---

# Tìm kiếm thông minh (theo nhu cầu, có AI)

Đã có ở: bài viết (`/topics?q=`), Kho repo, AI Templates. Hợp nhất: tìm từ khóa (`rankPosts`) + tìm theo nghĩa (vector, OpenAI `text-embedding-3-small`) gộp bằng RRF, lấy 20-30 ứng viên rồi Claude Haiku 5.5 chọn 0-5 mục kèm một câu lý do. LLM lỗi, quá 8 giây hoặc hết ngân sách thì trả kết quả lọc, không có lý do (`ai: false`).

## Các file chính
- Cấu hình, hằng số, giá: `backend/src/config/aiSearch.ts` (số ứng viên, giới hạn IP, ngân sách ngày `dailyBudgetUsd`, `AI_PRICES`).
- Bài viết: `services/needSearch.ts`, `needRerank.ts`, `aiIndex.ts` (chia theo H2, thẻ “vấn đề” do Haiku sinh), controller `posts.ts` (`GET /api/posts/find`).
- Repo và thư viện: `services/itemCorpus.ts` (nạp mục, dựng `text`/`snippet`/`doc`), `itemSearch.ts`, `controllers/itemFind.ts`, route `GET /api/repos/find`, `GET /api/library/find?type=`.
- Chi phí: bảng `ai_usage` (`services/aiUsage.ts`), hiện ở admin “Chi phí tìm kiếm AI”. Vector: `post_vectors`, `item_vectors (kind, item_id)`. Cron VPS `*/5` chạy `node dist/scripts/ai-index.js` (chỉ nhúng lại mục đổi nội dung).
- Giao diện dùng chung: `components/ui/SmartSearchUI.tsx` (`SmartIconButton`, `SmartFrame`), `app/kho-repo/_components/SmartSearch.tsx` (`useSmartSearch`, `SmartResults`), thanh tìm `RepoToolbar` nhận prop `smart`.

## Thêm tìm thông minh cho một danh sách mới
1. **Đo trước, chỉ làm nếu rõ ràng hơn tìm từ khóa.** Lấy mẫu 35-40 mục thật, viết câu hỏi kiểu nhu cầu (không lặp tên mục) + 5 câu lạc đề, thêm vào `backend/scripts/search-eval-items.json` (đáp án phải có thật trong DB), chạy `npx tsx scripts/search-eval.ts keyword|retrieve|full <loại>` và so. Mốc đã đạt: repo 15/35 → 32/35, thư viện 28/37 → 37/37, chi phí khoảng 0,0005 USD/lượt, p95 3-4,5 giây.
2. Thêm loại vào `itemCorpus.ts` (`Kind`, hàm nạp: `text` ngắn gọn gồm tên + mô tả + dùng khi nào; `id` ổn định), route `/find` dùng `findHandler({kind, group?, hydrate})`, và `syncItems(kind)` trong `scripts/ai-index.ts`. Không cần bảng mới (`item_vectors` có cột `kind`).
3. Giao diện: nút icon ✨ trong thanh tìm hoặc cạnh tiêu đề (không dùng khung to), kết quả mở bên dưới, có nút đóng. Quy tắc ở `blog-design`.
4. Câu tìm dưới 3 ký tự không gọi AI (nút mờ, chạm thì hiện lời nhắc).

## Chạy thử ở máy
- Cần `OPENAI_API_KEY` và `ANTHROPIC_API_KEY` trong `backend/.env`; `unset` các biến cùng tên trong shell để `.env` được dùng. Lập chỉ mục: `npx tsx scripts/ai-index.ts` (khoảng 2 phút cho 11 nghìn mục, vài cent).
- Dùng cổng riêng (đã dùng 4217 cho backend, 3217 cho web; 3100 là của phiên khác). Build web: `API_URL=http://localhost:4217 API_PROXY_URL=http://localhost:4217 npm run build` rồi `next start -p 3217`.
- Mỗi IP chỉ 10 lượt AI/10 phút và 30 lượt/ngày; test nhiều thì restart backend để xóa bộ đếm (nằm trong bộ nhớ).
- Kiểm tra mobile bằng `newContext({isMobile:true, hasTouch:true})` (cho `pointer: coarse`); nút khóa dùng `aria-disabled` nên Playwright phải `tap({force:true})`.

## Bẫy đã gặp
- `lib/http.ts` đổi mọi lỗi thành `Error` thường: lấy thông báo bằng `error.message`, `isAxiosError` luôn sai.
- Đừng gắn `key` đổi theo câu tìm ở trang server (khung bị nhân đôi khi gõ từ ô trống); tự reset trong component client.
- Cột `grid` thiếu `min-w-0` làm trang tràn ngang ở 320px.
- Tooltip chỉ hiện với chuột thật (`pointer-fine`) hoặc focus bàn phím; cảm ứng thì có chữ “AI” và lời nhắc.
- Điểm yếu đã biết: câu lạc đề đôi khi vẫn ra một mục gần nghĩa nhất (trả rỗng đúng khoảng 3/5). Siết bằng ngưỡng điểm thì đổi lại bỏ sót câu đúng.
- Prompt: câu ngắn kiểu từ khóa nghĩa là “chọn mục về chủ đề đó” (đã có trong `needRerank.ts`).

## Deploy (chỉ khi chủ blog nói OK; đọc `publish-flow` và `_workspace/vps-tuanitz.md`)
1. Bảng mới hay đổi schema trên VPS: hỏi trước. Backup trước bằng `mysqldump --defaults-file` (tạo file từ `.env`; `~/.my.cnf` của `fepass` đè `MYSQL_PWD`), kiểm kích thước file, `set -e`, xóa file mật khẩu sau khi dùng.
2. Thứ tự: PR → merge → gửi backend (`git archive origin/main backend`) → `npm ci && npm run build` → chạy `schema.sql` → `npm prune --omit=dev` → `pm2 restart blog-it-api` → `node dist/scripts/ai-index.js` → build frontend qua tunnel (`ssh -L 14000:localhost:4000`, xóa `.next/cache/fetch-cache` trước) → tar sang `~/blog-it/web` → `pm2 restart blog-it-web`.
3. Kiểm tra bản thật: API `find` trả `ai: true`, build ID khớp, bấm nút ở cả máy tính và 375px. Giới hạn chi tiêu trên OpenAI và Anthropic do chủ blog đặt ở bảng điều khiển của họ.
4. Đổi nội dung chính sách bảo mật trong admin nếu thay đổi cách dùng dữ liệu (seed dùng `INSERT IGNORE` nên không tự cập nhật).
