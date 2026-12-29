# Thuật ngữ và liên kết nội bộ

## Thuật ngữ: bảng `glossary_terms` và `[[slug]]` (chủ blog chốt 21/12/2026)

Blog chủ yếu về công nghệ, nên thuật ngữ nào người mới có thể chưa biết thì **không giải thích dài trong thân bài**, mà đánh dấu để người đọc bấm vào xem (nghĩa ngắn trong khung nhỏ, nghĩa đầy đủ ở `/thuat-ngu/<slug>`). Thuật ngữ là chủ đề chính của bài thì vẫn định nghĩa trong bài như thường.

- **Cú pháp:** `[[slug]]` hiện chữ của thuật ngữ; `[[slug|chữ hiển thị]]` khi cần giữ đúng chữ trong câu (hoa thường, dạng tiếng Việt, slug có gạch nối như `http-429`). Slug lạ không báo lỗi, chỉ hiện chữ thường.
- **Kết quả:** lần đầu trong bài là chữ gạch chấm kèm dấu `?` nhỏ, bấm mở khung giải thích; các lần sau tự thành link tới trang thuật ngữ. **Chỉ đánh dấu lần đầu**, các lần sau cứ viết chữ thường.
- **Không đánh dấu** trong tiêu đề, khối code, `code` inline, khung `> [!SUMMARY]`, chú thích ảnh, **mục Câu hỏi thường gặp** (dữ liệu FAQPage gửi Google giữ nguyên `[[...]]`, gặp 23/12/2026), và **dòng của bảng** (dấu `|` của `[[slug|chữ]]` làm vỡ ô bảng). Không đánh dấu ở đoạn bài tự định nghĩa thuật ngữ đó. Khoảng tối đa 8 chỗ mỗi bài, ưu tiên từ dễ làm người mới vấp.
- **Thuật ngữ phải có sẵn trong bảng:** thêm vào `backend/data/glossary.json` (`slug`, `term`, `short_desc` 1-2 câu, `body_md` 3-6 câu kèm một ví dụ đời thường, giọng như bài blog, không hứa quá), rồi `cd backend && npx tsx scripts/import-glossary.ts`. Trước khi deploy bài phải nhập cả trên VPS (đổi schema: hỏi chủ blog). Định nghĩa không chắc thì tra nguồn hoặc bỏ, đừng viết theo trí nhớ.
- **Với bài mới:** viết xong, quét thuật ngữ rồi đánh dấu, rồi mới qua Pre-Review Gate (bước 7 của `SKILL.md`). Nghĩa đã được giải thích ngay tại chỗ (“**X là** …”) thì không đánh dấu thêm.
- Chưa deploy code tính năng này thì bản chạy cũ (cổng 3000 ở máy chủ blog) hiện thô `[[...]]`; kiểm bằng bản có code mới.

## Liên kết nội bộ hai chiều và bản đồ cụm chủ đề (từ 17/12/2026)

Mỗi bài mới phải nối vào các bài đã có **và** các bài đã có phải nối ngược về bài mới. Làm đủ ba bước, không bỏ bước nào:

1. **Trước khi viết:** lấy danh sách bài đã đăng (`curl localhost:4000/api/posts` hoặc đọc bảng dưới), chọn 1-3 bài thật sự liên quan để link trong thân bài (ở chỗ khái niệm nền, không dồn vào Đọc thêm) và ghi vào brief.
2. **Khi đẩy bài vào DB:** thêm link ngược vào bài cũ liên quan, gồm một dòng trong `## Đọc thêm` (nói vì sao nên đọc) và, nếu bài cũ có đoạn nói đúng chủ đề, một câu link trong thân. Dùng một script tạm trong `backend/scripts/` (đọc `content_md`, `replace`, `UPDATE`, rồi xóa script); kiểm tra bằng `curl` trang bài cũ thấy link mới.
3. **Sau khi xong:** thêm dòng cho bài mới vào bảng cụm dưới đây.

| Cụm | Bài (slug) |
|---|---|
| TLS, chứng chỉ, HTTPS | `tls-ssl-la-gi` (bài gốc), `chrome-ngung-tin-cay-chung-chi-p-256`, `replay-attack-la-gi` (0-RTT) |
| Xác thực, đăng nhập | `oauth-la-gi` (bài gốc), `sso-la-gi`, `replay-attack-la-gi` |
| Kiểm tra website bằng công cụ miễn phí | `agent-readiness-la-gi`, `chrome-ngung-tin-cay-chung-chi-p-256` |
| Sự nghiệp | `freelance-lap-trinh-bao-gia` (bài gốc), `cach-bao-gia-phan-mem` |
| Deploy, hosting, cloud | `deploy-len-vercel`, `saas-la-gi` (SaaS, PaaS, IaaS) |
| AI tìm kiếm, GEO | `geo-la-gi` (bài gốc), `agent-readiness-la-gi`, `robots-txt-cho-ai-crawler` (robots.txt, giới hạn bot AI) |
| AI và kiểm chứng code | `rattle-la-gi` |
| Đánh giá và kiểm toán LLM | `response-framing-trong-llm-la-gi` (bài gốc, Series 1/8) |
| AI agent và MCP | `mcp-la-gi` (bài gốc), `cloudflare-code-mode-mcp`, `agent-readiness-la-gi` |
| Frontend, trợ năng | `web-accessibility-la-gi` (bài gốc), `agent-readiness-la-gi` |
| Bình luận, kiểm duyệt | `chan-binh-luan-tuc-tiu` (bài gốc), `oauth-la-gi` |
| Thanh toán tự động, webhook | `webhook-la-gi` (bài gốc), `thanh-toan-tu-dong-pay2s` |
| Chữ ký số, hóa đơn điện tử | `chu-ky-so-doanh-nghiep` (bài gốc), `usb-token-la-gi`, `sim-pki-la-gi`, `chu-ky-so-tu-xa-la-gi`, `chu-ky-so-hsm-la-gi` |
| Backend khác | `uuid-la-gi`, `goroutines-la-gi`, `hashmap-trong-golang`, `synchronous-va-asynchronous-la-gi`, `clean-architecture-la-gi`, `httpsms-la-gi` |

Bài tin chen ngang cụm (như Chrome P-256) vẫn link về bài gốc của cụm và được bài gốc link lại. Link chỉ thêm khi hai bài thật sự liên quan, không thêm cho đủ số lượng.
