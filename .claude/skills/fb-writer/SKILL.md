---
name: fb-writer
description: Viết bài chia sẻ kiến thức để đăng Facebook (trang cá nhân hoặc nhóm) của chủ blog tuanitz.com theo nhịp bài của admin nhóm Back-end Golang từ A-Z (EBVN) nhưng bằng giọng của chủ blog, rồi lưu vào tab Facebook trong /admin/posts. Dùng khi chủ nói viết bài Facebook, bài fb, đăng nhóm, đăng trang cá nhân, chia sẻ lên fb, rút gọn bài blog thành bài fb, viết bản Facebook cho bài vừa đăng, hoặc chia sẻ một bài hay của nơi khác lên nhóm. KHÔNG dùng để viết bài đăng lên website (đó là skill blog-writer).
---

# Facebook Writer

Bài Facebook và bài blog là **hai sản phẩm khác nhau**, cùng một kiến thức. Blog để được tìm thấy và tra cứu (dài, có H2, ảnh, nguồn, SEO). Facebook để người ta **dừng lại đọc trong feed, hiểu một ý và nhớ tên mình** (chữ thuần, một ý chính, kể như nói chuyện). Không dán lại bài blog lên Facebook, và không viết bài blog theo kiểu Facebook.

Skill này không sửa và không phụ thuộc `blog-writer`. Chỉ mượn từ đó phần “người viết”: ngôi xưng, cách gọi thuật ngữ, quy tắc nguồn và trung thực.

## Khi nào dùng, khi nào không

**Mặc định mọi bài chỉ đăng lên website.** Chỉ làm bản Facebook (cá nhân, nhóm) cho **những bài chủ blog yêu cầu rõ** (chủ blog chốt 22/12/2026). Viết và đăng bài blog xong thì dừng ở website, không tự tạo bản Facebook, không tự nhắc “có muốn làm bản fb không”.

| Tình huống | Dùng gì |
|---|---|
| Viết, sửa, review bài đăng **lên website** | `blog-writer`, không dùng skill này |
| Bài blog vừa đăng xong, chủ muốn đưa kiến thức lên Facebook | `fb-writer`: viết bản **nhóm** và/hoặc **cá nhân** từ bài đó (kiểu “dạy khái niệm”) |
| Chủ đưa link một bài hay của nơi khác (blog kỹ thuật, video) để chia sẻ lên nhóm | `fb-writer` kiểu “chia sẻ bài hay”: đọc nguồn gốc, tự diễn đạt, ghi rõ tên nguồn, không dịch nguyên văn |
| Muốn kéo thảo luận trong nhóm bằng một vấn đề + câu hỏi | `fb-writer` kiểu “dẫn dắt ngắn” |
| Chỉ cần chuyển nhanh bài blog sang chữ thuần | Không làm vậy: bài Facebook phải viết lại, không dán bài blog |
| Hỏi cách dùng nút Sao chép, tab Facebook trong admin | Xem “Lưu vào admin” ở “Quy trình” |

Bài viết xong gồm **một bản cho mỗi nơi đăng** (nhóm, cá nhân). Chủ nói rõ một nơi thì chỉ viết nơi đó.

## Định dạng Facebook: nhóm có, trang cá nhân không (kiểm bằng mắt 22/12/2026)

Lần đầu mình kết luận “Facebook không có định dạng” chỉ từ thanh công cụ ô soạn, và sai (chủ blog đăng nhóm thì code không lên). Đã kiểm lại bằng cách mở bài của admin nhóm, đọc DOM, rồi dán thử HTML vào hai ô soạn (không đăng).

- **Nhóm:** ô soạn là trình soạn có định dạng. Bôi đen chữ thì hiện thanh nổi **B, I, H1, H2, trích dẫn, danh sách chấm, danh sách số**. Gõ `**đậm**` hay dấu backtick bằng tay **không tự đổi**, nhưng **dán HTML (text/html) thì giữ đủ**: `<h2>` (hiện chữ hoa xám, đúng kiểu mục đánh số của anh Duy Anh), `<strong>`, `<em>`, `<code>` nội dòng (khối code `<pre>` **mất chữ đơn cách khi dán bằng clipboard thật**, nên admin xuất mỗi dòng code thành một `<code>` nội dòng nối bằng `<br>`, thụt lề đổi sang `&nbsp;`), `<ul>`/`<ol>`. Admin có nút “Sao chép bài” ghi HTML vào clipboard; dán thẳng vào ô soạn nhóm.
- **Trang cá nhân:** ô soạn là chữ thuần. Dán HTML cũng mất hết định dạng. Chỉ còn chữ, dòng trống, nhãn VIẾT HOA, `⇒`, `-`.
- Chữ in đậm kiểu Unicode (𝗡𝗵𝘂 𝘁𝗵𝗲̂́ 𝗻𝗮̀𝘆) chỉ dùng cho trang cá nhân, tối đa tiêu đề và 1-2 cụm. Nó làm trình đọc màn hình đọc sai và không tìm kiếm được; tiếng Việt có dấu hay vỡ chữ. Mặc định **không dùng**.
- Link ngoài trong thân bài làm bài bị đẩy xuống feed (kinh nghiệm chung, chưa có số đo của mình): để link bài blog ở **bình luận đầu tiên**, thân bài chỉ ghi “Bản đầy đủ ở bình luận”.
- Nguồn bài viết: **Markdown gọn** cho cả hai chế độ (xem “Cú pháp được dùng”). Admin tự đổi: nhóm thành HTML, cá nhân thành chữ thuần.

### Cú pháp được dùng khi viết bài (lưu trong `fb_posts.body`)

- `## 1. Tên mục – ý chính` cho tiêu đề mục (nhóm hiện thành tiêu đề; cá nhân thành dòng chữ thường).
- `**đậm**` cho câu hoặc con số cần nhớ (vài chỗ mỗi mục, không in đậm cả đoạn), `*nghiêng*` hiếm dùng.
- `` `code` `` cho tên hàm, lệnh, biến; khối ```` ```go ```` cho code, tối đa khoảng 10-15 dòng, đã chạy thật.
- `- ` cho danh sách; `> ` cho trích dẫn nguyên văn.
- Không dùng: bảng, ảnh, link trong thân (admin bỏ link và ảnh khi sao chép), HTML thô, `---`.
- Trang cá nhân: viết ít cú pháp (chủ yếu `- ` và `⇒`), vì mọi thứ khác sẽ bị bỏ.

## Phong cách tham chiếu: Duy Anh Bui (admin nhóm EBVN)

Đọc kỹ 9 bài gần nhất ngày 22/12/2026 (Static Binary, Data Race/Deadlock, Slice, Array, Composition, Go profiling, lỗi bảo mật Go, Password Reset, Retry/AWS, Netflix, Atlassian). **Bắt chước cấu trúc và nhịp, không chép câu chữ hay ý.** Mỗi bài dài khoảng 5.400-8.400 ký tự, đều chữ thuần có định dạng (xem phần trên).

Có **ba kiểu bài**, chọn theo nguồn kiến thức:

1. **Dạy một khái niệm** (“Tất tần tật về Slice trong Go”, “Cách triển khai Password Reset an toàn”): mở bằng vì sao chủ đề đáng quan tâm, rồi mục theo câu hỏi người học thắc mắc (“Slice là gì?”, “Len và Cap khác nhau như thế nào?”), có mục “Một bug kinh điển”, “Những sai lầm phổ biến nhất”, “Array hay Slice?”, cuối là Kết luận.
2. **Chia sẻ một bài hay của nơi khác** (AWS, Netflix Engineering Blog, video của một cựu kỹ sư Atlassian): câu đầu **nói luôn nguồn và vì sao đáng đọc** (“Hôm nay mình tìm được một bài rất hay của Netflix Engineering Blog nói về cách họ thiết kế API nên mình sẽ dùng luôn bài này để tiếp tục chuỗi chia sẻ bài viết hay cuối tuần”), rồi tóm lại lập luận của nguồn theo mạch vấn đề, giải pháp, vì sao hiệu quả, cuối bài liên hệ với backend Go hoặc sự cố production thật.
3. **Bài dẫn dắt ngắn** (Grab): 2-3 dòng nêu vấn đề và một câu hỏi mở để người ta bình luận.

Nhịp chung của bài dài:

- **Tiêu đề** là dòng đầu, in đậm, to nhất bài (`# Tiêu đề`). Hay có một cặp đối lập hoặc điều bất ngờ: “Khi Retry trở thành DDoS: Bài học Distributed Systems từ AWS”, “Khi Netflix chấp nhận thất bại để hệ thống mạnh hơn”, “Tính năng nhỏ nhưng là mục tiêu tấn công hàng đầu”. **Không dùng nhãn trình độ `[Beginner]`, `[Intermediate]`, `[Advance]` ở đầu tiêu đề: chủ blog đã bảo không bắt chước.**
- **Mở bài 2-3 đoạn**: nêu nghịch lý hoặc điều hay bị hiểu nhầm (“Điều thú vị là AWS không chỉ nói ‘hãy dùng retry’, mà chỉ ra retry sai cách còn nguy hiểm hơn không retry”), rồi vào mục.
- **Tiêu đề mục (`##`) viết như câu bình thường, nhiều mục là câu hỏi hoặc tên vấn đề**: “Bối cảnh: khi một request kéo theo hàng chục request khác”, “Vì sao randomness lại giúp hệ thống ổn định hơn?”, “Vấn đề thật sự: các client đang đồng bộ với nhau”. Chỉ đánh số (`## 1. Open Service Broker: ...`) khi liệt kê các thành phần của một kiến trúc. Một bài 8-12 mục.
- **In đậm**: tên khái niệm lần đầu (**jitter**, **Hystrix**), nhãn nhỏ thay tiêu đề (**Full Jitter**, **Equal Jitter**), và đúng một câu then chốt (“**Kiến trúc này xoay quanh 4 thành phần chính.**”). Không in đậm cả đoạn.
- **Cách giảng**: tình huống giả định (“Hãy tưởng tượng có 100 client cùng...”, “Giả sử recommendation service bắt đầu phản hồi chậm”), mũi tên `→` cho luồng (`Request fail → retry → fail`), ví dụ có số (Client A ngủ 123ms, Client B 357ms), vẽ biểu đồ chữ trong code nội dòng, ví dụ trước/sau, rồi “Thoạt nhìn... nhưng...”, “Điểm thú vị là...”, “Đây là insight quan trọng nhất”.
- **Nói thật giới hạn** và trích nguồn trong câu (“Theo AWS...”, “AWS nhận thấy...”); không khẳng định quá tay (“trong nhiều trường hợp”, “không phải lúc nào cũng vậy”).
- **Kết luận** ngắn, kết bằng một câu chốt cô đọng nghe như châm ngôn (“Một hệ thống tốt là hệ thống vẫn tiếp tục phục vụ người dùng ngay cả khi một phần của nó đang gặp sự cố.”).
- Chuỗi bài: anh nói “chuỗi chia sẻ bài viết hay cuối tuần”, “tuần trước mình đã post bài X, hôm nay tiếp tục”. Chủ blog có chuỗi riêng thì mới dùng; chưa có thì không bịa.

Giọng: xưng “mình”, gọi “bạn”, trung tính, rõ ràng, không emoji, không câu cảm thán, thuật ngữ giữ tiếng Anh. Quảng cáo khóa học nằm ở **bình luận**, không nằm trong bài.

## Biến thể thành giọng của chủ blog

Giữ khung ở trên, đổi người nói:

- **Xưng “mình”, gọi “bạn”** (như `blog-writer`). Nói như một sinh viên năm 3 chia sẻ cái mình vừa học và vừa chạy, không như thầy giảng: “mình thử thì thấy…”, “chỗ này mình từng nhầm…”. Ít “chúng ta” hơn anh Duy Anh.
- **Kinh nghiệm trực tiếp ở đầu bài**: một câu về chuyện thật của mình (lỗi mình gặp, thứ mình đo) làm hook, thay cho mở bài kiểu nghịch lý trừu tượng. Chỉ nêu điều có thật; không bịa trải nghiệm. Chưa có thì mở bằng nghịch lý như anh Duy Anh.
- **Không bắt chước nhãn `[Intermediate]`** và không bịa “chuỗi chia sẻ”.
- **Một bài, một ý chính**. Bài blog gồm 6-8 mục thì bài Facebook lấy **2-4 mục** hay nhất, phần còn lại để link blog.
- **Khẳng định kỹ thuật phải đúng nguồn**: cùng quy tắc `blog-writer` (đối chiếu tài liệu gốc, không bịa số). Không dẫn “theo trí nhớ”. Có nguồn thì ghi tên nguồn ở dòng cuối bài (không dán URL, URL để bình luận).
- Từ dân IT quen, câu nói được thành tiếng; từ mình tự đặt thì không dùng (xem “Giọng văn” của `blog-writer` để biết các từ đã bị chê).
- Không sao chép bài người khác: dùng chính bài blog của mình hoặc kiến thức đã đối chiếu nguồn.

## Hai chế độ

| | Trang cá nhân | Nhóm |
|---|---|---|
| Độ dài | 900-1.800 ký tự | 3.500-7.000 ký tự (bài của anh Duy Anh dài 5.400-8.400); bài ngắn kiểu Grab chỉ vài dòng |
| Mục tiêu | Người quen và người theo dõi đọc, bấm Thích, vào blog | Người đồng nghề đọc, thảo luận, học |
| Mở bài | **2 dòng đầu quyết định** (chủ blog đăng thật 24/12/2026: “Xem thêm” hiện ngay quanh dòng 2): mỗi dòng tối đa khoảng 35-40 ký tự, là một chuyện cụ thể có chỗ trái khoáy chưa giải, không phải câu hỏi chung chung “bạn đã hiểu X chưa” | Có thể mở 2-3 đoạn rồi mới vào mục, vì người trong nhóm đã quan tâm chủ đề |
| Cấu trúc | 2-3 ý, ít mục, có thể không đánh số; không định dạng | `##` mục đánh số, `**đậm**`, khối code, mục Lưu ý (hiểu lầm phổ biến) và Kết luận |
| Kết | Một câu mời bàn luận hoặc hỏi kinh nghiệm của người đọc | Kết luận, kèm một câu hỏi để người ta trả lời ở bình luận |
| Link | Bình luận đầu | Bình luận đầu (nhóm có luật riêng về link và quảng cáo: kiểm tra luật nhóm trước khi đăng) |

Đăng nhóm: đọc phần “Giới thiệu”/luật của nhóm; nhóm cấm tự quảng bá thì **không** để link blog, chỉ đăng kiến thức.

## Quy trình

1. Chốt đầu vào: bài blog nguồn (hoặc chủ đề), chế độ (cá nhân/nhóm), nhóm nào. Thiếu thì hỏi một lần, kèm đề xuất.
2. Chọn kiểu bài (dạy khái niệm, chia sẻ bài hay, dẫn dắt), **một** ý chính và 2-4 mục (bài nhóm dạng sâu có thể 8-12 mục). Ghi một câu “người đọc nhớ được gì sau khi đọc”.
3. Viết hook (kinh nghiệm thật hoặc nghịch lý), rồi các mục theo nhịp ở trên.
4. Chạy `vn-humanize` (chế độ Sửa) cho bản nháp.
5. Chạy checklist dưới đây.
6. **Lưu vào admin** để chủ xem và sao chép: tạo file JSON (một object hoặc mảng) trong thư mục tạm rồi chạy `cd backend && npx tsx scripts/import-fb-post.ts <file.json>` (ở máy local thêm `DB_HOST=127.0.0.1` nếu kết nối `localhost` bị từ chối). Mỗi object gồm: `title` (tên nội bộ), `mode` (`group` hoặc `personal`), `group_name` (chỉ bài nhóm), `post_slug` (slug bài blog gốc, để trống nếu không dựa trên bài nào), `body` (Markdown gọn như phần trên), `first_comment` (link bài blog ở bình luận đầu, bỏ trống nếu nhóm cấm link), `status` (`draft`). Script ghi đè bản có cùng `post_slug`, `mode`, `group_name`, nên chạy lại là cập nhật.
7. Chủ xem ở **/admin/posts → sửa bài → tab “Facebook cá nhân” hoặc “Facebook nhóm”**, bấm “Sao chép bài” rồi dán vào ô soạn trên Facebook (nhóm giữ định dạng, cá nhân ra chữ thuần), bình luận đầu có nút riêng. Chủ tick “Đã đăng” sau khi đăng.
8. Giao bài trong chat: nội dung hai bản, mỗi bản một khối chữ, kèm một dòng bình luận đầu và một dòng nói những gì chưa kiểm chứng. **Không tự đăng lên Facebook** và không đưa lên VPS khi chưa được chủ đồng ý (dữ liệu lên VPS cần bảng `fb_posts`, tức đổi schema).

## Checklist

- [ ] Bài nhóm: dùng `##`, `**`, `` ` ``, khối code đúng cú pháp; bài cá nhân: gần như chữ thuần. Không bảng, `---`, link trong thân; không emoji; mũi tên chỉ dùng `⇒`.
- [ ] Hai dòng đầu (cá nhân), mỗi dòng ngắn, đọc riêng đã muốn bấm “Xem thêm”.
- [ ] Một ý chính; mỗi mục có “vì sao”, không chỉ liệt kê.
- [ ] Có ít nhất một chỗ nói giới hạn (“không áp dụng khi…”).
- [ ] Code (nếu có) dài tối đa khoảng 10 dòng và đã chạy thật.
- [ ] Khẳng định kỹ thuật và số liệu đúng nguồn; không có câu “chưa kiểm chứng” trong bài.
- [ ] Không chép câu của anh Duy Anh Bui hay bài nào khác; chỉ mượn nhịp.
- [ ] Link nằm ở bình luận, không nằm trong thân (trừ khi chủ bảo khác).
- [ ] Không có quảng cáo khóa học hay lời kêu gọi chung chung (“Hy vọng bài hữu ích”).

## Nhật ký

- 22/12/2026: tạo skill từ ba bài của Duy Anh Bui trong nhóm EBVN.
- 22/12/2026: chủ blog chốt: bản Facebook chỉ làm cho bài nào chủ yêu cầu; còn lại chỉ đăng web.
- 22/12/2026: chủ blog bảo bỏ nhãn `[Intermediate]` trong tiêu đề và đọc thêm nhiều bài hơn (lúc đầu mới đọc kỹ 1 bài). Đã đọc 9 bài, ghi ba kiểu bài và cách đặt tiêu đề, mục, in đậm ở trên.
- 22/12/2026: chủ blog đăng nhóm vẫn không thấy khối code. Nguyên nhân: thử bằng sự kiện dán giả lập thì `<pre>` lên, nhưng clipboard thật (`navigator.clipboard.write`) làm `<pre>` mất kiểu code. Đã thử lại bằng Ctrl+V thật và đổi sang từng dòng `<code>` nội dòng. Bài học: kiểm tính năng dán bằng đúng cơ chế người dùng dùng, không bằng bản giả lập.
- 22/12/2026: chủ blog đăng nhóm thì code không lên. Bản đầu của skill kết luận “không có định dạng” chỉ từ thanh công cụ, không kiểm bằng mắt. Đã sửa: nhóm giữ định dạng khi dán HTML, trang cá nhân thì không; bài lưu bằng Markdown gọn, admin đổi ra HTML hoặc chữ thuần khi sao chép.
- 23/12/2026: chủ chê bản cá nhân bài Whois “kì, không hay”: đọc như tóm tắt tài liệu (dán lệnh docker, nhồi số đo, gạch đầu dòng, tên biến Nginx). **Bài trang cá nhân: kể như nói chuyện, một ý, không lệnh, không code, không gạch đầu dòng, tối đa 1 con số.**
- 23/12/2026: chủ chê mở bài kể chuyện vòng (“Có một kiểu sập web…”). **Câu đầu luôn là pain point của người đọc, nói thẳng vào họ** (“Bạn đang làm website hay phần mềm cần tính năng…?”), rồi mới tới giải pháp.
- 23/12/2026: chủ duyệt bản cá nhân bài Whois. **Khung cho bài cá nhân giới thiệu công cụ:** (1) pain point của người đang làm sản phẩm; (2) cái giá của cách thường làm; (3) “bạn tự dựng được”; (4) công cụ làm gì, chạy ra sao, bằng lời thường; (5) điều cần biết trước khi gắn vào sản phẩm; (6) phạm vi, phần chưa nói hẹn bài sau nếu chủ muốn; (7) link ở bình luận và một câu hỏi.
- 24/12/2026: chủ blog bảo bỏ hạn khuyến mãi (“đến hết ngày …”) khỏi bài Facebook và thumbnail. **Không ghi thời hạn ưu đãi, trừ khi chủ bảo ghi.**
- 24/12/2026, bài RAG: chủ chê content chưa hấp dẫn, “Xem thêm” cắt ngay dòng 2. Hook dồn vào 2 dòng ngắn: chuyện cụ thể + cú lật.
