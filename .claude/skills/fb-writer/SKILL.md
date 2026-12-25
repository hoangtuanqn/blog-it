---
name: fb-writer
description: Viết bài chia sẻ kiến thức để đăng Facebook trang cá nhân của chủ blog tuanitz.com, rồi lưu vào tab “Facebook cá nhân” trong /admin/posts. Dùng khi chủ nói viết bài Facebook, bài fb, đăng trang cá nhân, chia sẻ lên fb, rút gọn bài blog thành bài fb, hoặc viết bản Facebook cho bài vừa đăng. KHÔNG dùng để viết bài đăng lên website (blog-writer) hay mô tả video TikTok, YouTube (video-post).
---

# Facebook Writer

Bài Facebook và bài blog là **hai sản phẩm khác nhau**, cùng một kiến thức. Blog để được tìm thấy và tra cứu (dài, có H2, ảnh, nguồn, SEO). Facebook để người ta **dừng lại đọc trong feed, hiểu một ý và nhớ tên mình** (chữ thuần, một ý chính, kể như nói chuyện). Không dán lại bài blog lên Facebook, và không viết bài blog theo kiểu Facebook.

Skill này không sửa và không phụ thuộc `blog-writer`. Chỉ mượn từ đó phần “người viết”: ngôi xưng, cách gọi thuật ngữ, quy tắc nguồn và trung thực.

## Khi nào dùng, khi nào không

**Mặc định mọi bài chỉ đăng lên website.** Chỉ làm bản Facebook cho **những bài chủ blog yêu cầu rõ** (chủ blog chốt 22/12/2026). Viết và đăng bài blog xong thì dừng ở website, không tự tạo, không tự nhắc.

**Chỉ còn trang cá nhân** (chủ blog bỏ bản đăng nhóm ngày 25/12/2026). Video TikTok, YouTube: skill `video-post`.

## Trang cá nhân

- Ô soạn là **chữ thuần**: chỉ có chữ, dòng trống, nhãn VIẾT HOA, `⇒`, `-`. Không dùng chữ đậm Unicode. Nút “Sao chép nội dung” trong admin tự bỏ dấu Markdown còn sót.
- **900-1.800 ký tự**, một ý chính, 2-3 ý phụ.
- **2 dòng đầu quyết định** (“Xem thêm” hiện ngay quanh dòng 2): mỗi dòng tối đa khoảng 35-40 ký tự, là chuyện cụ thể có chỗ trái khoáy chưa giải, hoặc nói thẳng vào pain point của người đọc. Không kể vòng, không hỏi chung chung “bạn đã hiểu X chưa”.
- **Kể như nói chuyện**, không lệnh, không code, không gạch đầu dòng, tối đa 1 con số.
- **Khung cho bài giới thiệu công cụ** (chủ duyệt 23/12/2026): pain point; cái giá của cách thường làm; “bạn tự dựng được”; công cụ làm gì bằng lời thường; điều cần biết trước khi gắn vào sản phẩm; phạm vi; link ở bình luận và một câu hỏi.
- **Link bài blog ở bình luận đầu**, thân bài chỉ ghi “Bản đầy đủ ở bình luận”.
- Giọng: xưng “mình”, gọi “bạn”, như một sinh viên năm 3 chia sẻ cái mình vừa học và vừa chạy. Chỉ kể trải nghiệm có thật. Không emoji, không câu cảm thán, không “Hy vọng bài hữu ích”.
- Khẳng định kỹ thuật đúng nguồn, không bịa số. Không ghi thời hạn ưu đãi, trừ khi chủ bảo.

## Quy trình

1. Chốt bài blog nguồn; thiếu thì hỏi một lần.
2. Chọn một ý chính, ghi một câu “người đọc nhớ được gì”.
3. Viết, chạy `vn-humanize` (chế độ Sửa), rồi checklist dưới đây.
4. **Lưu vào admin:** tạo file JSON trong thư mục tạm rồi chạy `cd backend && npx tsx scripts/import-fb-post.ts <file.json>` (máy local thêm `DB_HOST=127.0.0.1` nếu `localhost` bị từ chối). Trường: `title` (tên nội bộ), `mode: "personal"`, `post_slug`, `body`, `first_comment` (link bài). Chạy lại là ghi đè bản cùng `post_slug`.
5. Chủ xem ở **/admin/posts → sửa bài → tab “Facebook cá nhân”**, bấm sao chép.
6. Giao trong chat: nội dung bài, bình luận đầu, và gì chưa kiểm. **Không tự đăng lên Facebook**, không đưa lên VPS khi chưa được đồng ý.

## Checklist

- [ ] Chữ thuần, không link trong thân, không emoji, mũi tên chỉ `⇒`.
- [ ] Hai dòng đầu ngắn, đọc riêng đã muốn bấm “Xem thêm”.
- [ ] Một ý chính, có một chỗ nói giới hạn.
- [ ] Số liệu đúng nguồn.

## Nhật ký

- 22/12/2026: chủ blog chốt: bản Facebook chỉ làm cho bài nào chủ yêu cầu; còn lại chỉ đăng web.
- 23/12/2026: chủ chê bản cá nhân bài Whois “kì, không hay”: đọc như tóm tắt tài liệu (dán lệnh docker, nhồi số đo, gạch đầu dòng, tên biến Nginx). **Bài trang cá nhân: kể như nói chuyện, một ý, không lệnh, không code, không gạch đầu dòng, tối đa 1 con số.**
- 23/12/2026: chủ chê mở bài kể chuyện vòng (“Có một kiểu sập web…”). **Câu đầu luôn là pain point của người đọc, nói thẳng vào họ** (“Bạn đang làm website hay phần mềm cần tính năng…?”), rồi mới tới giải pháp.
- 23/12/2026: chủ duyệt bản cá nhân bài Whois. **Khung cho bài cá nhân giới thiệu công cụ:** (1) pain point của người đang làm sản phẩm; (2) cái giá của cách thường làm; (3) “bạn tự dựng được”; (4) công cụ làm gì, chạy ra sao, bằng lời thường; (5) điều cần biết trước khi gắn vào sản phẩm; (6) phạm vi, phần chưa nói hẹn bài sau nếu chủ muốn; (7) link ở bình luận và một câu hỏi.
- 24/12/2026: chủ blog bảo bỏ hạn khuyến mãi (“đến hết ngày …”) khỏi bài Facebook và thumbnail. **Không ghi thời hạn ưu đãi, trừ khi chủ bảo ghi.**
- 24/12/2026, bài RAG: chủ chê content chưa hấp dẫn, “Xem thêm” cắt ngay dòng 2. Hook dồn vào 2 dòng ngắn: chuyện cụ thể + cú lật.
- 25/12/2026: chủ blog bỏ bản đăng nhóm (cả trong admin); skill chỉ còn trang cá nhân.
- 25/12/2026, bài video báo giá: chủ sửa mở bài. **Câu khách hỏi ghi đầy đủ như ngoài đời** (“Website này giá bao nhiêu em?”, không chỉ “bao nhiêu em?”), sau 2 dòng đầu thêm một câu gợi tò mò về cách làm (“… nếu bạn chưa tìm hiểu kỹ phương pháp này...”). Hai yêu cầu này thắng mức 35-40 ký tự ở dòng 1.
- 25/12/2026, bài ChatGPT Business: **bài ưu đãi, nhận đồ free thì mở đầu trực diện** (“NHẬN NGAY X 0Đ”), không hỏi “Bạn muốn thử…?”, không kể vòng; thân bài vài bước `⇒` thật gọn (được ngắn hơn 900 ký tự). Thắng quy tắc mở bằng pain point và khung bài giới thiệu công cụ.
