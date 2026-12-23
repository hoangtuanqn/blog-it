# SEO, được AI trích dẫn và bài đã đăng

## Để bài được tìm thấy (chất lượng trước, không nhồi chữ)

Không có cách đảm bảo xếp hạng; chỉ có viết đúng điều người ta gõ và trả lời tốt hơn bài khác.

1. **Một bài, một câu hỏi tìm kiếm.** Title và H2 dùng đúng cách người đọc gõ ("uuid là gì", "v4 v7 khác nhau gì"), không dùng từ văn vẻ.
2. **Đáp án trong 3-5 dòng đầu**, kèm câu định nghĩa "**X là** ...".
3. **Meta description** viết theo mục “Câu dưới tiêu đề”. Không liệt kê từ khóa hay tên ngôn ngữ.
4. **Có thứ bài khác không có:** số đo tự chạy, hình tự vẽ, trải nghiệm thật. Đây là phần tạo chất lượng.
5. **Không lan man:** đoạn nào không giúp hiểu hoặc làm được gì thì xóa. Không nhồi từ khóa, không kéo dài cho đủ chữ.
6. Phần kỹ thuật do frontend lo, bài chỉ cần cung cấp dữ liệu đúng: sitemap, canonical, JSON-LD, và các thẻ `robots` (kèm `googlebot` với `max-image-preview:large`), `publisher`, `author`, `creator`, `keywords`, và header HTTP `X-Robots-Tag` (public: `index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1`; trang riêng tư như `/dang-nhap`, `/saved`, `/admin`, `/api`: `noindex, nofollow`, cấu hình ở `frontend/next.config.ts`) (frontend sinh từ trường tag của bài; từ 2026-12-17). Vì `keywords` lấy từ tag nên mỗi bài phải có 3-6 tag đúng chủ đề, viết thường, gạch nối (`replay-attack`, `oauth`), không tag chung chung. Google không dùng thẻ `keywords` để xếp hạng (có thẻ chỉ để công cụ chấm SEO không báo thiếu). Trang riêng tư giữ `noindex`. Bài chỉ cần có title, meta description và slug rõ nghĩa.
7. **Không mở bài bằng câu báo trước kiểu "Bài viết này của <tên site> sẽ giúp bạn hiểu rõ X, cơ chế và cách phòng chống".** Câu đó chiếm đúng chỗ cần trả lời (đoạn đầu là nơi công cụ tìm kiếm và AI trích dẫn), và tên site không tạo thêm giá trị. Mở bằng tình huống 1-2 câu, rồi câu định nghĩa có từ khóa chính ("**X là** ..."); câu phạm vi bài đặt ở đoạn 3, không nhắc tên site (tên site chỉ nằm ở byline, `og:site_name`, hậu tố title).
8. **Từ khóa chính xuất hiện nguyên cụm, đúng chỗ:** đầu title ("Replay Attack là gì? ..."), H1, câu định nghĩa, một H2 dạng "X là gì và hoạt động thế nào?", H2 "Cách phòng chống X", meta description, slug ngắn là từ khóa ("replay-attack-la-gi"). Từ khóa phụ (tên tiếng Việt như "tấn công phát lại", thuật ngữ liên quan như nonce, timestamp, DNS amplification) xuất hiện tự nhiên một lần ở chỗ hợp ngữ cảnh. Không nhồi từ khóa. Không có dữ liệu lượt tìm kiếm (Search Console, DataForSEO) thì không khẳng định "từ khóa hot"; chọn từ khóa theo cách người đọc gõ.
9. **Liên kết:** từ khóa nguồn gốc là hyperlink có tên (`[Kaspersky](url)`), không dán URL trần; ít nhất một link nội bộ trong thân bài ngoài mục Đọc thêm; bài cũ liên quan nên có link ngược sang bài mới (sửa khi đăng). Backlink từ site khác là việc ngoài bài (outreach, bài hợp tác), không nhét tên site hay link trang chủ vào mở bài để "gắn backlink".
10. **Bài cô đọng vẫn đủ ý:** đưa bảng so sánh lên ngay sau mở bài làm bản đồ, gộp các khối code cùng một demo thành một khối, danh sách phòng chống tối đa 4 bullet mỗi nhóm, mỗi H2 một ý; cắt chữ chứ không cắt ý.

## Phong cách để được tìm thấy và được trích dẫn (SEO và AI search)

**Nguyên tắc gốc:** theo tài liệu "AI features and your website" của Google Search Central, các tính năng AI của Google (AI Overviews, AI Mode) không đòi hỏi tối ưu riêng ngoài SEO cơ bản, và không cần file hay mẹo dành riêng cho AI (kể cả `llms.txt`). Vì vậy viết cho người đọc trước; mọi quy tắc dưới đây là cách viết tốt cho người đọc, đồng thời dễ được xếp hạng và trích dẫn.

1. **Chọn bài theo cụm chủ đề, không rải đều.** Mỗi mảng lớn (hiện là Backend và Bảo mật/xác thực) có một bài gốc và các bài con, link qua lại. Trước khi viết, xem danh sách bài đã đăng để: (a) chọn bài tiếp theo thuộc cụm, (b) bảo đảm mỗi bài một từ khóa chính, không trùng ý bài cũ (tự cạnh tranh với chính mình), (c) liệt kê bài cũ có thể gắn link nội bộ.
2. **Mỗi bài có ít nhất một thứ không có ở các trang đứng đầu:** demo tự chạy, số đo, sự cố có ngày tháng, hoặc trải nghiệm làm nghề. Bài chỉ tổng hợp nguồn công khai thì thêm demo hoặc góc nhìn riêng, nếu không thì chưa nên đăng.
3. **Dạng từ khóa nên nhắm:** "X là gì", "X khác Y", "X hoạt động thế nào", "cách phòng chống/khắc phục X", "lỗi X". Chọn theo cách người Việt gõ; không khẳng định "từ khóa hot" khi không có dữ liệu.
4. **Viết câu dễ trích dẫn:** câu định nghĩa tự đứng được (nhắc lại tên khái niệm, không mở bằng "nó", "điều này"); H2 là câu hỏi và 2-3 câu đầu dưới đó là câu trả lời; bảng hoặc danh sách cho so sánh và quy trình; mỗi con số kèm nguồn, ngày hoặc điều kiện đo; một khái niệm một tên; có `## Kết luận` với bullet Cần nhớ. Mỗi mục tự hiểu được khi tách khỏi bài, không viết kiểu "như đã nói ở trên".
5. **Tạo niềm tin (E-E-A-T bằng chứng, không bằng lời tự khen):** ghi môi trường và phiên bản của demo, nguồn gốc dẫn bằng hyperlink, nói thẳng giới hạn của bằng chứng, chỉ đổi ngày cập nhật khi nội dung thật sự đổi.
6. **Không viết:** khẳng định tuyệt đối không dữ liệu ("không thể bỏ qua", "tốt nhất", "ổn hơn hẳn"); so sánh với đối thủ không nguồn; quảng cáo hay giá sản phẩm nhồi vào kết luận (ví dụ bài hướng dẫn của một nhà cung cấp hosting kết bằng bảng giá VPS); nội dung AI viết xong để nguyên (chung chung, ví dụ giả, lời chào sáo); nhồi từ khóa; bài mỏng hàng loạt; chép dàn ý từ trang đứng đầu.
7. **Brief ngắn trước khi viết** (giữ trong chat hoặc bản nháp, không đăng): người đọc là ai, một câu hỏi chính, từ khóa chính và phụ, thứ mình thêm so với các bài hiện có, danh sách link nội bộ dự kiến. Viết xong đọc lại như người đọc: intent có khớp câu hỏi chính không, câu nào nghe như văn mẫu thì sửa hoặc xóa.

## Bảng tự chấm 21 câu trước khi đăng (nội dung hữu ích, viết cho người)

Nguồn: bảng câu hỏi đánh giá nội dung hữu ích mà chủ blog dán ngày 17/12/2026 (21 câu đúng/sai, cùng loại câu hỏi Google khuyên tự hỏi khi viết). Chấm bài như người đọc khó tính; câu nào hụt thì sửa bài rồi mới đăng. Bài OAuth chấm lần đầu hụt 2 câu: **#18 kinh nghiệm trực tiếp** và **#14 uy tín của site**. Hai câu này hay hụt nhất ở blog tổng hợp kiến thức, nên có quy tắc riêng bên dưới.

| Nhóm | Câu | Bài phải làm được |
|---|---|---|
| Nguyên bản, chiều sâu | 1-4, 9 | Có ít nhất một thứ trang khác không có (demo chạy, số đo, sự cố có ngày, phân tích riêng); phủ đủ chủ đề; không chỉ viết lại nguồn; hơn các bài đang đứng đầu ở đúng điểm người đọc cần |
| Tiêu đề | 5-6 | Title mô tả rõ chủ đề, dạng "X là gì? ...", không giật, không phóng đại |
| Đáng lưu, đáng giới thiệu | 7-8 | Có bảng tóm tắt, câu định nghĩa, Kết luận để người đọc lưu lại hoặc dẫn lại |
| Chỉn chu | 10-12 | Đọc lại soát chính tả và văn phong; chạy `check-post.ts`; không đăng bài mỏng, không viết hàng loạt theo khuôn |
| Tin cậy | 13, 15, 16 | Nguồn gốc dẫn hyperlink, số liệu có ngày và điều kiện đo, đã đối chiếu lại nguồn, không còn lỗi sự thật kiểm chứng được |
| Kinh nghiệm trực tiếp | 18 | Xem quy tắc "Dấu vết trải nghiệm" bên dưới |
| Uy tín site | 14 | Xem quy tắc "Uy tín" bên dưới |
| Hữu ích, đọc xong đạt mục tiêu | 17, 19-21 | Một câu hỏi chính, đáp án sớm, đọc xong làm được hoặc hiểu được điều tiêu đề hứa |

**Dấu vết trải nghiệm (câu 18, bắt buộc).** Mỗi bài có ít nhất một đoạn cho thấy chính mình đã làm, viết bằng ngôi "mình" và cụ thể đến mức người đọc kiểm chứng được:
- Lệnh hoặc code mình đã chạy, kèm môi trường (ngôn ngữ, version, OS) và output thật.
- Một lỗi hoặc điều bất ngờ mình gặp khi làm và cách xử lý ("mình gặp ... khi ..., hóa ra ...").
- Ảnh chụp màn hình từ chính lần chạy của mình (không dùng ảnh người khác chụp).
- Lựa chọn của mình có lý do ("mình chọn A vì đã thử B và ...").

Không bịa trải nghiệm: bài nào chưa có thứ gì thật để kể thì chạy demo trước khi viết, hoặc chưa đăng. Bài chỉ tổng hợp tài liệu mà không có dấu vết nào thì chưa đạt câu 18, dù đúng và đủ nguồn. Đặt dấu vết sớm (mở bài hoặc đoạn demo), không dồn xuống cuối.

**Uy tín (câu 14).** Uy tín của site tích lũy theo thời gian và bài viết không tự tạo ra bằng lời khen. Ở mức bài, làm được những điều sau: dẫn nguồn gốc (RFC, tài liệu chính thức) với ngày và version; nói thẳng giới hạn của bằng chứng; link qua lại với bài cùng cụm chủ đề để site thể hiện chiều sâu ở một mảng; không khẳng định tuyệt đối thiếu dữ liệu. Phần ở ngoài bài (trang Giới thiệu, hồ sơ tác giả, liên kết mạng xã hội trong dữ liệu có cấu trúc) do chủ blog và frontend lo, không nhét vào thân bài; gặp thì báo chủ blog.

## Áp dụng quy tắc mới cho bài cũ

Mỗi lần quy tắc trong file này đổi, rà lại các bài đã đăng: lấy `content_md` từng bài ghi ra file nháp (thêm dòng `# title` và `**Meta description:**` ở đầu), chạy `check-post.ts` với từ khóa chính của bài, sửa mọi FAIL và các WARN mang tính hình thức (Kết luận, câu quá dài, URL trần, link nội bộ, ảnh còn dòng "minh họa"). Chỉ sửa cách trình bày và nguồn đã kiểm chứng; không bịa demo, số đo hay trải nghiệm cho bài chưa có (ghi riêng danh sách bài còn hụt câu 18 để báo chủ blog). Sửa xong ghi vào DB local, kiểm tra trên trình duyệt, chờ chủ blog OK rồi mới deploy theo `publish-flow`. Link ngược từ bài cũ sang bài mới chỉ thêm khi hai bài thật sự liên quan.
