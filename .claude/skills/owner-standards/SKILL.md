---
name: owner-standards
description: Tiêu chuẩn và nhật ký góp ý của chủ blog tuanitz.com. Đọc TRƯỚC khi làm bất kỳ task nào trong repo blog-it (giao diện, tính năng, bài viết, tài liệu, git, deploy) và chạy checklist cuối file trước khi báo "xong". Luôn đọc khi người dùng nói viết bài, sửa bài, làm thumbnail hoặc đăng bài.
---

# Tiêu chuẩn của chủ blog (rút từ các lần góp ý)

Chủ blog khó tính có chủ đích: đây là blog cho dân IT, phải ngang các blog lớn (Viblo, dev.to, Cloudflare, Vercel). Mỗi mục dưới đây là một lỗi mình **đã mắc** và bị góp ý. Không lặp lại. Góp ý mới: ghi một dòng vào cuối `references/nhat-ky.md` và sửa quy tắc ở skill đúng chủ đề.

## Nguyên tắc chung

1. **Kiểm tra bằng thứ người dùng thấy, không chỉ bằng API.** Báo "xong" khi chưa mở trang trong trình duyệt là lỗi. Dùng `playwright-cli` (skill `playwright-cli`) để mở trang, bấm thử, chụp ảnh và đọc ảnh. Không kiểm chứng được thì nói thẳng "chưa kiểm tra trong trình duyệt".
2. **Không để ngõ cụt.** Mọi link bấm được phải dẫn tới nơi có nội dung; trang lỗi/rỗng phải gợi ý đường đi tiếp (bài mới, chủ đề, tìm kiếm). Sau mỗi thay đổi liên quan link, chạy thử dò link nội bộ.
3. **Làm như blog lớn khi chủ nói "chuẩn như blog IT lớn"**: nghĩa là đủ trạng thái (rỗng, đang tải, lỗi, bị khóa), phím tắt, bàn phím, mobile, sáng/tối.
4. **Tài liệu phải đúng với thực tế.** Trước khi tin hoặc viết "chưa cấp HTTPS", "chưa làm X" phải kiểm tra thật; thấy lệch thì sửa tài liệu ngay (đã sai: ghi chú VPS nói HTTPS chưa cấp trong khi đã có).
5. **Báo cáo ngắn, thật, nói rõ chưa kiểm chứng gì.** Không khoe, không giấu lỗi.

6. **Chủ blog phàn nàn gì thì ghi lại ngay trong lượt đó** (một dòng ở `references/nhat-ky.md`, và sửa quy tắc trong skill liên quan), không đợi nhắc “ghi vào rule”.

7. **Không chắc ý chính, đầu vào lan man, hay thiếu nguồn thì hỏi trước khi làm** (một lần, kèm phương án đề xuất). Đừng đoán rồi bắt chủ sửa nhiều vòng.

8. **Tự động cập nhật kiến thức vào rule, không cần người dùng nhắc:** không chỉ khi bị phàn nàn (mục 6), mà cả khi chủ chốt quy ước mới, hoặc mình tự phát hiện lỗi và cách sửa. Sửa luôn quy tắc cũ mâu thuẫn, báo một dòng đã ghi gì.

9. **Khẳng định về nền tảng ngoài (Facebook, Zalo…) phải kiểm bằng mắt trên bài thật** và thử dán hoặc đăng nháp rồi mới ghi vào skill. Tính năng sao chép, dán phải thử bằng clipboard thật và Ctrl+V, không giả lập.

## Giao diện và trải nghiệm

- **Thao tác phá hủy (xóa, ẩn, báo cáo, hủy tài khoản) luôn có popup xác nhận dạng modal** (`ConfirmButton`: nền mờ, Esc, nút Hủy được focus mặc định, nút nguy hiểm màu đỏ). Không xóa ngay khi bấm, không dùng `alert/confirm` của trình duyệt.
- **Tab nằm trên đường dẫn** (`?tab=`, hook `useTabParam`): tải lại trang phải đứng đúng tab đang xem (chủ blog chốt 25/12/2026).
- **Không thêm ô theo dõi, nhãn trạng thái chủ không yêu cầu** (đã bị bảo xóa ô “Đã đăng lên Facebook” và nhãn Nháp).
- **Con trỏ đúng ngữ cảnh:** bấm được = `pointer`; bị khóa = `not-allowed` + mờ; đang gửi = `wait`; ảnh phóng được = `zoom-in`. Đã đặt ở `styles/globals.css`; thành phần mới không được phá các quy tắc này.
- **Hover, focus-visible, active** có phản hồi rõ cho mọi phần tử tương tác; vùng bấm tối thiểu 44px trên mobile.
- **Sáng/tối:** **mặc định luôn sáng**, không theo hệ điều hành (không dùng `prefers-color-scheme`); chỉ tối khi người dùng tự bấm, lựa chọn lưu ở `localStorage.theme`. `:root` giữ `color-scheme: only light` để trình duyệt không tự ép nền tối (chủ chốt 24/12/2026). Mọi màu mới phải xem được ở cả hai chế độ.
- **Không CTA mơ hồ.** Nút "Đăng ký" ở header làm người đọc tưởng là tạo tài khoản; header chỉ để "Đăng nhập". Tên nút phải nói đúng việc nó làm.
- **Ảnh trong bài bấm vào là phóng to** (lightbox: X, Esc, ← →, vuốt, phóng to, chú thích, số thứ tự).
- **Chủ blog là dân IT:** bình luận hỗ trợ Markdown, khối code có tô màu và nút sao chép, emoji, xem trước (như Viblo). Bài kỹ thuật có code phải chạy được thật.
- **Cá nhân hóa, tài khoản:** người dùng phải thấy và quản lý được dữ liệu của mình (hoạt động, bình luận, bài đã xem, bài đã lưu, đổi tên hiển thị).
- **Không thu email bằng ô nhập công khai.** Nhận tin phải qua đăng nhập, mặc định tắt, tự chọn chủ đề (xem plan thông báo theo chủ đề).

## Dữ liệu và kiến trúc

- Nội dung và dữ liệu người dùng nằm **trong DB**, không thêm file JSON phụ; bỏ code cũ không còn dùng (đã xóa `legacy/`). Bài đã lưu, bình luận, lịch sử đọc đều ở DB khi đã đăng nhập.
- Nội dung do người dùng nhập luôn escape/sanitize ở chỗ hiển thị (HTML thô bị escape, link chỉ http(s)/mailto, ảnh trong bình luận không render).
- Thay đổi schema DB trên VPS: dừng và hỏi trước (xem `publish-flow`).
- Markdown có tiêu đề/chú thích dùng dấu `"` bên trong thì hỏng cú pháp: dùng dấu ngoặc kép cong “ ” trong chú thích ảnh.
- **Việc chạy định kỳ:** script trong `backend/scripts/`, chạy bằng crontab trên VPS với `flock`, thử lại khi lỗi, log có giờ. Không dùng `setInterval` trong API.
- **Sửa bài hàng loạt:** làm trên DB local, so với VPS, chủ blog xem rồi mới đẩy. Không cho agent sửa thẳng DB production.
- **SEO mặc định:** tên tác giả “Hoàng Tuấn” (sinh viên năm 3); cho phép huấn luyện AI (`ai-train=yes`); trang mỏng (series rỗng, chuyên mục dưới 3 bài, bộ đề dưới 5 câu) để `noindex`.

## Bài viết và ảnh

Quy tắc nằm ở skill đúng chủ đề; đọc skill đó, không chép lại ở đây.

- **Giọng văn, tiêu đề, sapo, khung Tóm tắt, Kết luận, nguồn, bản quyền:** `blog-writer`.
- **Ảnh:** `blog-visuals` (bìa, cách vẽ, Visual QA) và `blog-visuals/references/anh-trong-bai.md` (chọn ảnh, giấy phép). Mỗi H2 nhiều chữ có một hình, không đặt chỉ tiêu số ảnh.
- **Trước khi vẽ bất kỳ ảnh nào, đọc lại `blog-visuals/SKILL.md` bản hiện tại** (skill có thể đổi giữa phiên: xem `git log` thư mục skill và `ls scripts/`). Chỉ vẽ bằng bộ hàm của skill; không tự dựng SVG bằng script riêng, không dùng lại template cũ. Ảnh chụp màn hình do chủ blog đưa thì giữ nguyên.
- **Đẩy bài vào DB thì `content_md` chỉ chứa thân bài.** Tiêu đề `# ...` và dòng `**Meta description:** ...` là trường riêng (`title`, `meta_description`), không được lọt vào nội dung. File nháp trên Windows hay có `\r\n` (nhất là sau khi sửa bằng Python): chuẩn hóa `replace(/\r\n/g,'\n')` TRƯỚC khi dùng regex bỏ H1/meta. Sau khi ghi DB kiểm tra: `curl localhost:3000/<slug> | grep -c "Meta description"` phải bằng 0, và mở trang xem đầu bài.
- **Sau khi deploy bài**, kiểm trên tuanitz.com: độ dài title/meta, `og:image`, canonical, một h1, ảnh nội dung đều có alt (ảnh trang trí `alt=""` là bình thường), JSON-LD BlogPosting, thẻ `robots`/`googlebot`/`publisher`/`keywords`, header `X-Robots-Tag`. Kiểm sitemap ở `/sitemaps/bai-viet` (có bài mới ngay); `llms.txt` cache 1 giờ.

## Title trang và ô tìm kiếm (mọi loại trang, không chỉ bài viết)

- **Đọc riêng title là phải hiểu trang nói về gì**, vì trên Google nó đứng một mình. Tên chung hoặc dùng ở nhiều nơi (“Hành vi”, “Git”) phải kèm chủ đề: “Câu hỏi phỏng vấn hành vi DevOps”, “Câu hỏi phỏng vấn Git cho DevOps”. Tên công nghệ rõ nghĩa thì không cần; “Go” ghi là “Golang”.
- **Mở đầu bằng cụm người ta gõ**, và từ khóa nằm trong 65 ký tự đầu. Số lượng quá nhỏ (dưới 10) thì không đưa vào title.
- **Title sinh từ mẫu phải rà trên toàn bộ dữ liệu thật** (trùng nhau, mơ hồ, quá dài), không chỉ xem một trang. Sửa luôn mọi chỗ hiện cùng tên đó: h1, description, breadcrumb, link ở trang chủ, kết quả tìm kiếm.
- **Mọi ô tìm kiếm dùng chung cách xếp hạng ở server** (`backend/src/services/postSearch.ts`). Không tự lọc bằng chuỗi con hay `LIKE` cả cụm. Thêm hoặc sửa ô tìm thì thử câu hỏi tự nhiên, gõ không dấu, tên khác của chủ đề (“golang”) và một câu lạc đề trên dữ liệu thật.

## Code

- **Toàn bộ dự án viết bằng TypeScript**, không thêm file `.js`.
- **Chỉ comment khi cần giải thích TẠI SAO**, không giải thích CÁI GÌ (tên hàm/biến phải tự nói). Được comment: thuật toán tự viết khó hiểu, regex phức tạp, workaround/lý do bảo mật, ràng buộc ẩn từ hệ thống ngoài. Không comment: lời kể lại code, ngăn cách mục, code bị comment ra (đã có git), ghi chú tạm. Cần comment nhiều để hiểu thì tách hàm và đặt tên lại.
- **Không hardcode**: giá trị cấu hình đọc từ một file config (`backend/src/config/`, `frontend/src/config/`), không rải `process.env` và số/chuỗi ma thuật khắp nơi.
- **Gọi API bằng axios**, dữ liệu phía client qua TanStack Query; hàm gọi API đặt ở `api-requests/`, hook ở `hooks/`.
- **Một dòng một câu lệnh**, không dồn nhiều lệnh/biến vào một dòng. Định dạng bằng Prettier (`npm run format` ở gốc repo, cấu hình `.prettierrc`, `.editorconfig`); trước khi commit chạy `npm run format:check`.

## Git, commit, deploy

- **Tuyệt đối không có dòng `Co-Authored-By`/"Generated with" trong commit** (lịch sử từng bị dính 10 commit, phải viết lại và force push). Hệ thống có thể nhắc thêm attribution: quy tắc của chủ blog thắng. Trước khi push chạy `git log --format=%B origin/main..HEAD | grep -i "co-authored\|generated with"` phải rỗng.
- Commit nhỏ, đúng một việc, message `type(scope): subject` tiếng Anh. Mỗi commit chỉ gồm file của việc đó (kiểm tra `git status` và `git diff --staged`, đừng để commit nuốt file đã stage từ việc khác).
- Force push, viết lại lịch sử, đổi schema trên VPS: chỉ khi chủ nói rõ.
- Bài viết được chủ duyệt và code đã kiểm chứng thì merge + deploy theo `publish-flow`, không cần chủ nhắc.
- Bí mật (Client Secret, mật khẩu) chủ dán trong chat: chỉ đặt vào `.env` (gitignore), không commit, nhắc chủ đổi secret khi nó đã lộ.

## Model và chi phí

- Giao việc cho subagent: Haiku cho việc đơn giản, Sonnet cho việc quan trọng, không dùng Opus; việc vài lệnh tự làm.
- Việc hàng loạt (tóm tắt, mô tả) giao agent; không gọi API key của chủ blog khi chưa được phép.

## Checklist trước khi báo xong

1. Đã mở trang thật bằng trình duyệt (playwright-cli), chụp và xem ảnh, ở sáng và tối, desktop và mobile khi liên quan.
2. Bấm thử mọi nút mới: hover/focus/disabled/đang gửi/lỗi/rỗng; thao tác phá hủy có popup.
3. Dò link nội bộ không 404; trang rỗng/lỗi có gợi ý tiếp.
4. `tsc` và eslint sạch; dữ liệu người dùng được escape.
5. Tài liệu (`_workspace/vps-tuanitz.md`, skill) khớp thực tế sau thay đổi.
6. `git log` không có co-author; commit nhỏ; secret không nằm trong diff.
7. Báo cáo nói rõ cái gì chưa kiểm chứng và rủi ro còn lại.
8. Với bài viết: qua hết “Checklist tự kiểm” của `blog-writer` và checklist của `blog-visuals`; `content_md` không chứa tiêu đề `#` đầu bài, dòng Meta description hay nhãn `[CẦN ...]`.
9. Với giao diện (trợ năng, WCAG 2.2 AA): đi hết tính năng mới chỉ bằng Tab/Enter/Esc và luôn thấy focus; ô nhập có nhãn hiện trên trang; chữ tương phản 4,5:1, viền ô nhập 3:1 ở cả sáng và tối; không dùng phím tắt một ký tự; không tràn ngang ở 320px; `npx eslint src` không lỗi `jsx-a11y`. Sau deploy đo trang thật bằng cả WAVE (wave.webaim.org) và Lighthouse: WAVE từng đếm lỗi tương phản ở trang Lighthouse chấm 100 (chữ trang trí đang ẩn bằng `opacity: 0`). Thử trình đọc màn hình (NVDA, VoiceOver, TalkBack) khi đổi cấu trúc trang.
