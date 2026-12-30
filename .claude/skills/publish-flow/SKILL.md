---
name: publish-flow
description: Quy trình mặc định của blog-it. Dùng khi viết/sửa bài blog xong và người dùng nói OK/đăng/deploy, và mỗi khi code đã thay đổi xong (commit, PR, merge, push, deploy lên VPS tuanitz.com không cần hỏi lại).
---

# Publish flow (đã được chủ blog cho phép làm mặc định)

Người dùng không muốn nhắc từng bước. Hai luồng dưới đây **tự chạy tới cùng**, chỉ dừng khi gặp mục "Dừng và hỏi". Thông tin VPS (IP, user, khoá SSH, lệnh PM2/nginx) nằm ở `_workspace/vps-tuanitz.md` (chỉ có trên máy này, không commit). Đọc file đó trước khi deploy; không ghi IP, mật khẩu hay giá trị `.env` vào repo.

## Luồng 1: bài viết

Bài nằm trong MySQL (không có trong git), ảnh nằm ở `media/<slug>/` (backend phục vụ `/media`, Next rewrite; ảnh chung của site như og-default vẫn ở `frontend/public/assets/`).

1. **Viết xong thì chỉ đẩy vào DB local**, status `published`, để người dùng xem ở `localhost:3000/<slug>`. Chưa đụng VPS. Báo link, tóm tắt ngắn.
2. **Chờ người dùng nói OK** (các kiểu: "ok", "được", "đăng đi", "deploy"). Còn họ yêu cầu sửa thì sửa trong DB local, chưa deploy.
3. **Khi đã OK, deploy ngay, không hỏi thêm:**
   - Copy ảnh mới của bài: `scp -r -i <key> media/<slug> fepass@<ip>:~/blog-it/media/` (không cần restart).
   - Xuất bài: `cd backend && npx tsx scripts/export-post.ts <slug> <scratchpad>/post.json`.
   - Lưu ý: `import-post` khi bài đã tồn tại chỉ cập nhật title, meta, lede, thumbnail, content_md, updated_at; KHÔNG cập nhật `category` và `author`. Đổi hai cột này thì chạy thêm một câu UPDATE trên VPS (đã gặp 21/12/2026).
   - Gửi `post.json` vào `~/blog-it/backend/` trên VPS, chạy `node dist/scripts/import-post.js post.json` ở đó (bản build của backend phải đã có `dist/`), rồi xóa `post.json`.
   - Thay ảnh đã đăng mà giữ nguyên tên file: trên VPS `rm -rf ~/blog-it/web/.next/cache/images && pm2 restart blog-it-web`, rồi mở trang bài bằng trình duyệt để xem (curl không gửi `Accept` như trình duyệt nên dùng cache khác). Trình duyệt người đọc vẫn giữ ảnh cũ tới 30 ngày; cần đổi ngay thì đổi tên file.
   - `pm2 restart blog-it-web` (chỉ cần khi frontend đổi; ảnh mới trong `media/` có hiệu lực ngay).
   - Kiểm tra: `curl` API `localhost:4000/api/posts/<slug>` và `localhost:3010/<slug>` trả 200, đếm thẻ `<img>` đủ số ảnh.
   - Báo cho Bing: ở máy local `cd backend && npx tsx scripts/indexnow.ts` (in `200` hoặc `202` là được). Google không nhận IndexNow, chỉ đọc sitemap. `/sitemap.xml` chỉ là mục lục; bài viết nằm ở `/sitemaps/bai-viet`, không cache, có bài mới ngay (29/12/2026). `curl` file đó chưa thấy slug thì gửi thẳng URL bài mới và bài vừa thêm link ngược tới `https://api.indexnow.org/indexnow`, dùng khóa trong script.
4. Commit ảnh mới theo luồng 2 (`docs(content): add <slug> images`) để repo không thiếu ảnh.
5. Báo kết quả một đoạn ngắn: đã lên, kiểm tra gì, còn gì chưa kiểm.

## Luồng 2: code đã thay đổi

**Chủ chốt 24/12/2026: làm xong chỉ chạy ở local, đưa link cho chủ xem, chờ OK rồi mới làm các bước dưới.** Câu này thắng mọi chữ “mặc định merge, deploy” ở dưới.

Mặc định (không cần người dùng nói gì thêm) khi một thay đổi code xong và đã kiểm chứng:

1. Theo `git-workflow`: nhánh `<type>/<mô-tả>`, commit nhỏ, message `<type>: <subject>`.
2. `git push -u origin HEAD`, mở PR (`gh pr create`), **merge luôn** (`gh pr merge --merge`), rồi `git checkout main && git pull`.
3. **Deploy theo phần đã đổi**, đúng các lệnh trong `_workspace/vps-tuanitz.md`:
   - **Trước khi build, so bản đang chạy trên VPS với `main`** (ngày của `web/.next/BUILD_ID`, `git log --first-parent`). `main` có tính năng khác chưa deploy, nhất là có đổi schema, thì không đẩy kèm: tạo worktree từ commit đang chạy, cherry-pick đúng commit được duyệt, `npm ci`, build ở đó, rồi báo chủ phần còn chờ (30/12/2026: series PR #62).
   - Đổi `backend/`: `git archive main backend | ssh ... tar -x -C ~/blog-it`, `npm ci --omit=dev`, `pm2 restart blog-it-api`.
   - Đổi `frontend/`: build ở local qua tunnel tới backend VPS, tar sang `~/blog-it/web`, `npm ci --omit=dev`, **sửa liên kết thư viện ngoài** `for l in .next/node_modules/sharp-*; do ln -sfn ../../node_modules/sharp "$l"; done` (bản build trên Windows ghi đường dẫn của máy local, không sửa thì ảnh bìa Kho repo trả 500), rồi `pm2 restart blog-it-web`. Sau deploy phải gọi một `/kho-repo/<slug>/og` và thấy 200.
   - Chỉ đổi docs/skills/ghi chú: không cần deploy.
4. Kiểm tra sau deploy (`pm2 ls`, curl trang chủ và một trang bài trả 200), rồi báo kết quả ngắn.

## Dừng và hỏi (không tự làm)

- Test, lint hoặc build lỗi, hoặc không kiểm chứng được thay đổi.
- Diff có bí mật (`.env*`, `backend/setup.sql`, mật khẩu, khoá, IP riêng) hoặc file không thuộc thay đổi này.
- Thay đổi schema DB, xóa/ghi đè dữ liệu bài trên VPS, hoặc sửa nginx/HTTPS/DNS.
- VPS dùng chung với FEPass: không đụng tiến trình `fepass-*` và file nginx `fepass-*`.
- Lệnh deploy lỗi giữa chừng: dừng, báo trạng thái hiện tại, không thử đi thử lại.
- Người dùng nói rõ "chưa deploy" / "đừng merge": làm theo lời họ, quy tắc mặc định này lùi lại.
