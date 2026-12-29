# SEO, được AI trích dẫn và bài đã đăng

Đọc khi chọn đề tài, đặt từ khóa, rà bài trước khi đăng hoặc làm mới bài cũ. Không có cách đảm bảo xếp hạng; chỉ có viết đúng điều người ta gõ và trả lời tốt hơn bài khác.

**Nguyên tắc gốc:** theo tài liệu "AI features and your website" của Google Search Central, các tính năng AI của Google (AI Overviews, AI Mode) không đòi hỏi tối ưu riêng ngoài SEO cơ bản, và không cần file hay mẹo dành riêng cho AI (kể cả `llms.txt`). Vì vậy viết cho người đọc trước; mọi quy tắc dưới đây là cách viết tốt cho người đọc, đồng thời dễ được xếp hạng và trích dẫn.

## Chọn đề tài và từ khóa

1. **Chọn bài theo cụm chủ đề, không rải đều.** Mỗi mảng lớn (hiện là Backend và Bảo mật/xác thực) có một bài gốc và các bài con, link qua lại. Trước khi viết, xem danh sách bài đã đăng để: (a) chọn bài tiếp theo thuộc cụm, (b) bảo đảm mỗi bài một từ khóa chính, không trùng ý bài cũ (tự cạnh tranh với chính mình), (c) liệt kê bài cũ có thể gắn link nội bộ.
2. **Một bài, một câu hỏi tìm kiếm.** Title và H2 dùng đúng cách người đọc gõ ("uuid là gì", "v4 v7 khác nhau gì"), không dùng từ văn vẻ.
3. **Dạng từ khóa nên nhắm:** "X là gì", "X khác Y", "X hoạt động thế nào", "cách phòng chống/khắc phục X", "lỗi X". Chọn theo cách người Việt gõ. Không có dữ liệu lượt tìm kiếm (Search Console, DataForSEO) thì không khẳng định "từ khóa hot".
4. **Brief ngắn trước khi viết** (giữ trong chat hoặc bản nháp, không đăng): người đọc là ai, một câu hỏi chính, từ khóa chính và phụ, thứ mình thêm so với các bài hiện có, danh sách link nội bộ dự kiến. Viết xong đọc lại như người đọc: intent có khớp câu hỏi chính không, câu nào nghe như văn mẫu thì sửa hoặc xóa.

## Trên trang

5. **Trả lời "là gì" sớm** bằng khung Tóm tắt có câu "**X là** ...".
6. **Từ khóa chính xuất hiện nguyên cụm, đúng chỗ:** 65 ký tự đầu của title, H1, câu định nghĩa, một H2 dạng "X là gì và hoạt động thế nào?", H2 "Cách phòng chống X", meta description, slug ngắn là từ khóa ("replay-attack-la-gi"). Từ khóa phụ (tên tiếng Việt như "tấn công phát lại", thuật ngữ liên quan như nonce, timestamp) xuất hiện tự nhiên một lần ở chỗ hợp ngữ cảnh. Không nhồi từ khóa.
7. **Viết câu dễ trích dẫn:** câu định nghĩa tự đứng được (nhắc lại tên khái niệm, không mở bằng "nó", "điều này"); H2 là câu hỏi và 2-3 câu đầu dưới đó là câu trả lời; bảng hoặc danh sách cho so sánh và quy trình; mỗi con số kèm nguồn, ngày hoặc điều kiện đo; một khái niệm một tên; có `## Kết luận` với bullet Cần nhớ. Mỗi mục tự hiểu được khi tách khỏi bài, không viết kiểu "như đã nói ở trên".
8. **Meta description** viết theo mục "Câu dưới tiêu đề" của `SKILL.md`. Không liệt kê từ khóa hay tên ngôn ngữ.
9. **Liên kết:** từ khóa nguồn gốc là hyperlink có tên (`[Kaspersky](url)`), không dán URL trần; ít nhất một link nội bộ trong thân bài ngoài mục Đọc thêm; bài cũ liên quan nên có link ngược sang bài mới (sửa khi đăng). Backlink từ site khác là việc ngoài bài (outreach, bài hợp tác), không nhét tên site hay link trang chủ vào mở bài để "gắn backlink".
10. **Không mở bài bằng câu báo trước** kiểu "Bài viết này của <tên site> sẽ giúp bạn hiểu rõ X...". Câu đó chiếm đúng chỗ cần trả lời (đoạn đầu là nơi công cụ tìm kiếm và AI trích dẫn). Tên site chỉ nằm ở byline, `og:site_name`, hậu tố title.
11. **Bài cô đọng vẫn đủ ý:** đưa bảng so sánh lên ngay sau mở bài làm bản đồ, gộp các khối code cùng một demo thành một khối, danh sách phòng chống tối đa 4 bullet mỗi nhóm, mỗi H2 một ý; cắt chữ chứ không cắt ý.

## Chất lượng và niềm tin

12. **Mỗi bài có ít nhất một thứ không có ở các trang đứng đầu:** demo tự chạy, số đo, hình tự vẽ, sự cố có ngày tháng hoặc trải nghiệm làm nghề. Bài chỉ tổng hợp nguồn công khai thì thêm demo hoặc góc nhìn riêng, nếu không thì chưa nên đăng.
13. **Không lan man:** đoạn nào không giúp hiểu hoặc làm được gì thì xóa. Không kéo dài cho đủ chữ.
14. **Tạo niềm tin (E-E-A-T bằng chứng, không bằng lời tự khen):** ghi môi trường và phiên bản của demo, nguồn gốc dẫn bằng hyperlink, nói thẳng giới hạn của bằng chứng, chỉ đổi ngày cập nhật khi nội dung thật sự đổi.
15. **Không viết:** khẳng định tuyệt đối không dữ liệu ("không thể bỏ qua", "tốt nhất", "ổn hơn hẳn"); so sánh với đối thủ không nguồn; quảng cáo hay giá sản phẩm nhồi vào kết luận; nội dung AI viết xong để nguyên (chung chung, ví dụ giả, lời chào sáo); nhồi từ khóa; bài mỏng hàng loạt; chép dàn ý từ trang đứng đầu.

## Frontend lo, bài chỉ cần đúng dữ liệu

Frontend sinh sitemap, canonical, JSON-LD, các thẻ `robots` (kèm `googlebot` với `max-image-preview:large`), `publisher`, `author`, `creator`, `keywords`, và header HTTP `X-Robots-Tag` (public: `index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1`; trang riêng tư như `/dang-nhap`, `/saved`, `/admin`, `/api`: `noindex, nofollow`, cấu hình ở `frontend/next.config.ts`). Vì `keywords` lấy từ tag nên mỗi bài phải có 3-6 tag đúng chủ đề, viết thường, gạch nối (`replay-attack`, `oauth`), không tag chung chung. Google không dùng thẻ `keywords` để xếp hạng (có thẻ chỉ để công cụ chấm SEO không báo thiếu). Bài chỉ cần có title, meta description và slug rõ nghĩa.

## Bảng tự chấm 21 câu trước khi đăng (nội dung hữu ích, viết cho người)

Nguồn: bảng câu hỏi đánh giá nội dung hữu ích mà chủ blog dán ngày 17/12/2026 (21 câu đúng/sai, cùng loại câu hỏi Google khuyên tự hỏi khi viết). Chấm bài như người đọc khó tính; câu nào hụt thì sửa bài rồi mới đăng. Bài OAuth chấm lần đầu hụt 2 câu: **#18 kinh nghiệm trực tiếp** và **#14 uy tín của site**. Hai câu này hay hụt nhất ở blog tổng hợp kiến thức, nên có quy tắc riêng bên dưới.

| Nhóm | Câu | Bài phải làm được |
|---|---|---|
| Nguyên bản, chiều sâu | 1-4, 9 | Có ít nhất một thứ trang khác không có (demo chạy, số đo, sự cố có ngày, phân tích riêng); phủ đủ chủ đề; không chỉ viết lại nguồn; hơn các bài đang đứng đầu ở đúng điểm người đọc cần |
| Tiêu đề | 5-6 | Title nói rõ chủ đề, gây tò mò mà không clickbait, không phóng đại |
| Đáng lưu, đáng giới thiệu | 7-8 | Có bảng tóm tắt, câu định nghĩa, Kết luận để người đọc lưu lại hoặc dẫn lại |
| Chỉn chu | 10-12 | Đọc lại soát chính tả và văn phong; chạy `check-post.ts`; không đăng bài mỏng, không viết hàng loạt theo khuôn |
| Tin cậy | 13, 15, 16 | Nguồn gốc dẫn hyperlink, số liệu có ngày và điều kiện đo, đã đối chiếu lại nguồn, không còn lỗi sự thật kiểm chứng được |
| Kinh nghiệm trực tiếp | 18 | Xem quy tắc "Dấu vết trải nghiệm" bên dưới |
| Uy tín site | 14 | Xem quy tắc "Uy tín" bên dưới |
| Hữu ích, đọc xong đạt mục tiêu | 17, 19-21 | Một câu hỏi chính, khung Tóm tắt trả lời sớm, đọc xong làm được hoặc hiểu được điều tiêu đề hứa |

**Dấu vết trải nghiệm (câu 18, bắt buộc).** Mỗi bài có ít nhất một đoạn cho thấy chính mình đã làm, viết bằng ngôi "mình" và cụ thể đến mức người đọc kiểm chứng được:
- Lệnh hoặc code mình đã chạy, kèm môi trường (ngôn ngữ, version, OS) và output thật.
- Một lỗi hoặc điều bất ngờ mình gặp khi làm và cách xử lý ("mình gặp ... khi ..., hóa ra ...").
- Ảnh chụp màn hình từ chính lần chạy của mình (không dùng ảnh người khác chụp).
- Lựa chọn của mình có lý do ("mình chọn A vì đã thử B và ...").

Không bịa trải nghiệm: bài nào chưa có thứ gì thật để kể thì chạy demo trước khi viết, hoặc chưa đăng (bài không về lập trình thì không chèn demo code: dùng bảng giá tự tra, tình huống thật). Bài chỉ tổng hợp tài liệu mà không có dấu vết nào thì chưa đạt câu 18, dù đúng và đủ nguồn. Đặt dấu vết sớm (mở bài hoặc đoạn demo), không dồn xuống cuối.

**Uy tín (câu 14).** Uy tín của site tích lũy theo thời gian và bài viết không tự tạo ra bằng lời khen. Ở mức bài, làm được những điều sau: dẫn nguồn gốc (RFC, tài liệu chính thức) với ngày và version; nói thẳng giới hạn của bằng chứng; link qua lại với bài cùng cụm chủ đề để site thể hiện chiều sâu ở một mảng; không khẳng định tuyệt đối thiếu dữ liệu. Phần ở ngoài bài (trang Giới thiệu, hồ sơ tác giả, liên kết mạng xã hội trong dữ liệu có cấu trúc) do chủ blog và frontend lo, không nhét vào thân bài; gặp thì báo chủ blog.

## Vì sao sapo viết theo khuôn đó (nghiên cứu 20/12/2026)

| Người đọc | Bằng chứng và giới hạn của nó |
|---|---|
| Lướt, ít đọc kỹ, nên ý chính lên đầu | [NN/g](https://www.nngroup.com/articles/how-users-read-on-the-web/): 79% người thử nghiệm lướt (1997); [kim tự tháp ngược](https://www.nngroup.com/articles/inverted-pyramid/) |
| Tò mò khi còn thiếu một mảnh, nhưng cần đủ cụ thể | [8.977 thử nghiệm tiêu đề](https://pmc.ncbi.nlm.nih.gov/articles/PMC11704130/): mơ hồ quá thì thêm cụ thể làm tăng bấm, cụ thể quá thì làm giảm |
| Chú ý chuyện xấu | [Dữ liệu Upworthy](https://pmc.ncbi.nlm.nih.gov/articles/PMC10202797/): mỗi từ tiêu cực tăng khoảng 2,3% tỷ lệ bấm (tương đối) |
| Nhận ra “chuyện của mình” khi thấy đúng hệ thống đang làm | Suy luận của mình và góp ý của chủ blog, chưa có nguồn |

Hai nghiên cứu lượt bấm đo tiêu đề tiếng Anh trên một trang Mỹ, không đo sapo tiếng Việt: coi là gợi ý. Độ dài 120-160 là lựa chọn của blog: [GOV.UK](https://guidance.publishing.service.gov.uk/writing-to-gov-uk-standards/writing-guidelines/summaries/) giới hạn tóm tắt 160 ký tự, còn [Google](https://developers.google.com/search/docs/appearance/snippet) nói không có giới hạn, chỉ cắt khi hiển thị.

## Áp dụng quy tắc mới cho bài cũ (bài đã đăng)

Mỗi lần quy tắc viết bài đổi, rà lại các bài đã đăng: lấy `content_md` từng bài ghi ra file nháp (thêm dòng `# title` và `**Meta description:**` ở đầu), chạy `check-post.ts` với từ khóa chính của bài, sửa mọi FAIL và các WARN mang tính hình thức (Kết luận, câu quá dài, URL trần, link nội bộ, ảnh còn dòng "minh họa"). Chỉ sửa cách trình bày và nguồn đã kiểm chứng; không bịa demo, số đo hay trải nghiệm cho bài chưa có (ghi riêng danh sách bài còn hụt câu 18 để báo chủ blog). Sửa xong ghi vào DB local, kiểm tra trên trình duyệt, chờ chủ blog OK rồi mới deploy theo `publish-flow`. Link ngược từ bài cũ sang bài mới chỉ thêm khi hai bài thật sự liên quan.
