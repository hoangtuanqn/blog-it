---
name: owner-standards
description: Tiêu chuẩn và nhật ký góp ý của chủ blog tuanitz.com. Đọc TRƯỚC khi làm bất kỳ task nào trong repo blog-it (giao diện, tính năng, bài viết, tài liệu, git, deploy) và chạy checklist cuối file trước khi báo "xong". Luôn đọc khi người dùng nói viết bài, sửa bài, làm thumbnail hoặc đăng bài.
---

# Tiêu chuẩn của chủ blog (rút từ các lần góp ý)

Chủ blog khó tính có chủ đích: đây là blog cho dân IT, phải ngang các blog lớn (Viblo, dev.to, Cloudflare, Vercel). Mỗi mục dưới đây là một lỗi mình **đã mắc** và bị góp ý. Không lặp lại. Mục mới thêm vào cuối "Nhật ký".

## Nguyên tắc chung

1. **Kiểm tra bằng thứ người dùng thấy, không chỉ bằng API.** Báo "xong" khi chưa mở trang trong trình duyệt là lỗi. Dùng `playwright-cli` (skill `playwright-cli`) để mở trang, bấm thử, chụp ảnh và đọc ảnh. Không kiểm chứng được thì nói thẳng "chưa kiểm tra trong trình duyệt".
2. **Không để ngõ cụt.** Mọi link bấm được phải dẫn tới nơi có nội dung; trang lỗi/rỗng phải gợi ý đường đi tiếp (bài mới, chủ đề, tìm kiếm). Sau mỗi thay đổi liên quan link, chạy thử dò link nội bộ.
3. **Làm như blog lớn khi chủ nói "chuẩn như blog IT lớn"**: nghĩa là đủ trạng thái (rỗng, đang tải, lỗi, bị khóa), phím tắt, bàn phím, mobile, sáng/tối.
4. **Tài liệu phải đúng với thực tế.** Trước khi tin hoặc viết "chưa cấp HTTPS", "chưa làm X" phải kiểm tra thật; thấy lệch thì sửa tài liệu ngay (đã sai: ghi chú VPS nói HTTPS chưa cấp trong khi đã có).
5. **Báo cáo ngắn, thật, nói rõ chưa kiểm chứng gì.** Không khoe, không giấu lỗi.

6. **Chủ blog phàn nàn gì thì ghi lại ngay trong lượt đó** (một dòng ở “Nhật ký”, và sửa quy tắc trong skill liên quan), không đợi nhắc “ghi vào rule”.

7. **Không chắc ý chính, đầu vào lan man, hay thiếu nguồn thì hỏi trước khi làm** (một lần, kèm phương án đề xuất). Đừng đoán rồi bắt chủ sửa nhiều vòng.

8. **Tự động cập nhật kiến thức vào rule, không cần người dùng nhắc:** không chỉ khi bị phàn nàn (mục 6), mà cả khi chủ chốt quy ước mới, hoặc mình tự phát hiện lỗi và cách sửa. Sửa luôn quy tắc cũ mâu thuẫn, báo một dòng đã ghi gì.

## Giao diện và trải nghiệm

- **Thao tác phá hủy (xóa, ẩn, báo cáo, hủy tài khoản) luôn có popup xác nhận dạng modal** (`ConfirmButton`: nền mờ, Esc, nút Hủy được focus mặc định, nút nguy hiểm màu đỏ). Không xóa ngay khi bấm, không dùng `alert/confirm` của trình duyệt.
- **Con trỏ đúng ngữ cảnh:** bấm được = `pointer`; bị khóa = `not-allowed` + mờ; đang gửi = `wait`; ảnh phóng được = `zoom-in`. Đã đặt ở `styles/globals.css`; thành phần mới không được phá các quy tắc này.
- **Hover, focus-visible, active** có phản hồi rõ cho mọi phần tử tương tác; vùng bấm tối thiểu 44px trên mobile.
- **Sáng/tối:** mặc định theo hệ điều hành (`prefers-color-scheme`), chỉ khi người dùng tự bấm đổi mới lưu lựa chọn; khi hệ điều hành đổi thì giao diện đổi theo nếu chưa tự chọn. Mọi màu mới phải xem được ở cả hai chế độ.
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

## Bài viết và ảnh

- Không sao chép bài người khác (bản quyền); chỉ tham khảo dàn ý rồi tự viết. Skill `blog-writer` là chuẩn giọng văn.
- Không phải ảnh nào cũng do AI hay code vẽ: trộn ảnh tự vẽ (số đo thật) với ảnh có giấy phép tái sử dụng, tải về `assets/`, ghi tác giả + giấy phép + URL.
- Mục Nguồn tham khảo ngắn (3-5 dòng), chỉ nguồn mà bài thật sự dựa vào.
- **Bài phải nhiều ảnh:** chủ blog ngán đọc chữ không. Mỗi H2 có nhiều chữ (khái niệm, so sánh, luồng, kiến trúc, tác động) đều phải có một hình minh họa; bài giải thích khái niệm dài nên có 6-8 hình thân bài chứ không chỉ 2-4. Vẽ bằng skill `blog-visuals`, mở từng ảnh xem trước khi chèn.
- **Không ghi "không phải số đo", "minh họa", "bài không có demo/số đo" ở bất kỳ đâu trong bài**: không trong câu mở bài, không trong chú thích "Hình n.", không vẽ vào ảnh. Người đọc không cần biết, và nó trông như bài tự nhắc thiếu sót. Chỉ ghi điều kiện đo (n, môi trường) khi hình/bảng thật sự là số đo.
- **Không có câu kiểu "mình chưa chạy thử" trong bài đăng.** Người đọc không cần nghe. Có code thì chạy thật rồi ghi một dòng kết quả (runtime + version + output); không chạy được thì bỏ code, đừng đưa code chưa chạy vào bài. Các nhãn nội bộ như `[CẦN NGUỒN]`, `[CẦN SỐ ĐO]` phải xử lý xong trước khi báo bài sẵn sàng, không để lộ trên trang; chỗ chưa kiểm chứng thì báo trong chat cho chủ.
- **Trước khi vẽ bất kỳ ảnh nào, đọc lại `blog-visuals/SKILL.md` bản hiện tại** (skill có thể đổi giữa phiên: xem `git log` thư mục skill và `ls scripts/`). Chỉ vẽ bằng bộ hàm của skill (`scripts/sketch/build.py` + `rd.js`, kiểu whiteboard vẽ tay, chữ Patrick Hand); **không tự dựng SVG bằng script riêng** và không dùng lại template cũ đã bị thay. Ảnh chụp màn hình do chủ blog đưa thì giữ nguyên, chỉ vẽ lại ảnh tự tạo.
- **Thumbnail (ảnh bìa) phải:** (1) nêu rõ bài giới thiệu gì (tiêu đề + một hình quen thuộc của chủ đề, ví dụ màn hình “Đăng nhập bằng …” cho bài OAuth); (2) thu hút khi lướt feed (một câu hỏi/hook ngắn, tương phản mạnh, chữ lớn, ít chữ nhỏ); (3) không dùng logo thương hiệu thật khi chưa có giấy phép rõ (Google cấm G đơn sắc ngoài nút chính thức, Simple Icons vẫn giữ nhãn hiệu): dùng ô chữ cái thay thế. Nếu dùng ảnh có sẵn từ web thì theo mục giấy phép của `blog-writer`. Hình trơ trọi hai ô chữ hoặc sơ đồ nhiều chữ nhỏ không đạt.
- **Đẩy bài vào DB thì `content_md` chỉ chứa thân bài.** Tiêu đề `# ...` và dòng `**Meta description:** ...` là trường riêng (`title`, `meta_description`), không được lọt vào nội dung. File nháp trên Windows hay có `\r\n` (nhất là sau khi sửa bằng Python): chuẩn hóa `replace(/\r\n/g,'\n')` TRƯỚC khi dùng regex bỏ H1/meta. Sau khi ghi DB kiểm tra: `curl localhost:3000/<slug> | grep -c "Meta description"` phải bằng 0, và mở trang xem đầu bài.
- **Title có hai vế: thuật ngữ rồi quyền lợi, vì người ta gõ thuật ngữ hoặc một câu hỏi thường.** Dạng: `<Thuật ngữ chính> là gì? Cách <việc người đọc muốn làm> của bạn có được ...` (ví dụ “Agent Readiness là gì? Cách kiểm tra website của bạn có được AI agent đọc”). **Không đưa tên miền hay tên công cụ ít người biết vào title** (người đọc chưa biết thì không gõ); tên công cụ để ở meta, `lede` và thân bài. Title dài tới khoảng 75 ký tự được, miễn thuật ngữ và ý chính nằm trong 65 ký tự đầu (Google cắt ở khoảng 60 ký tự, phần sau thành “...”); trên trang bài tiêu đề xuống dòng bình thường (`text-pretty`, không `text-balance`); `meta_description` 140-155 ký tự, không quá 160 (ví dụ title ngắn: “OAuth là gì? OAuth 2.0, 2.1 và OIDC khác nhau thế nào”). Sau khi deploy kiểm tra trên tuanitz.com: độ dài title/meta, `og:image`, canonical, một h1, ảnh nội dung đều có alt (ảnh trang trí `alt=""` là bình thường), JSON-LD BlogPosting, thẻ `robots`/`googlebot`/`publisher`/`keywords` và header `X-Robots-Tag`; sitemap và llms.txt cache 1 giờ nên bài mới có thể chưa hiện ngay. Hook KHÔNG đặt ở title mà ở `lede`.
- **`lede` và `meta_description` là cùng 2 câu ngắn, dễ đọc** (mục “Câu dưới tiêu đề” của `blog-writer`).
- **Mục “Đọc thêm” chỉ hiện khi có bài thật sự liên quan** trong blog (kiểm tra danh sách bài đã đăng); không có thì xóa hẳn mục, không để placeholder. Link ngoài không thay cho link bài nội bộ nhưng có thể có nếu thật sự hữu ích.
- **Khẳng định kỹ thuật không kiểm chứng được thì đối chiếu tài liệu gốc rồi dẫn nguồn**, không viết “theo trí nhớ của mình” hay “chưa kiểm chứng” vào bài.
- Đánh số ảnh “Hình n.” theo thứ tự xuất hiện; thêm hoặc đổi chỗ ảnh thì đánh số lại và sửa mọi câu dẫn “Hình n” trong bài.

- **Chỉ chèn thứ hợp với loại bài và người đọc.** Trước khi thêm khối code, bảng, callout, hình hay đoạn kỹ thuật, hỏi: người đọc bài này có cần nó để hiểu hoặc làm theo không? Không thì bỏ. Bài nghề nghiệp, thu nhập, kỹ năng mềm không có khối code (kể cả để chứng minh phép tính, hay đóng khung thư mẫu): công thức viết bằng chữ, thư mẫu viết thành trích dẫn. Quy tắc “dấu vết trải nghiệm” không phải lý do để nhét code vào bài.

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

## Nhật ký góp ý

- 15-16/12/2026: không sao chép bài nguồn; ảnh không toàn AI; nguồn tham khảo ít; tài liệu HTTPS sai; thêm co-author vào commit (vi phạm); bài đã lưu phải ở DB; bỏ `legacy/`; nút "Đăng ký" ở header gây hiểu nhầm.
- 16/12/2026 (vòng 2): bình luận cần Markdown + code; xóa phải có popup xác nhận; con trỏ/trạng thái bị khóa phải đúng; xác nhận sáng/tối theo hệ điều hành; bỏ khối "Một email mỗi tuần"; 404 phải có bài gợi ý; `/topics?q=` không bấm được và không hiện bài; ảnh bài cần lightbox; phải ghi lại các góp ý này thành quy tắc.

- 16/12/2026 (vòng 3, bài OAuth): bài ít ảnh, chữ nhiều gây ngán; câu “mình chưa chạy thử” không nên xuất hiện trong bài; thumbnail phải nêu rõ chủ đề, hình quen thuộc, thu hút (vẽ lại 4 lần vẫn chưa đạt vì chỉ là sơ đồ trơ); dòng “Meta description” và tiêu đề lọt vào nội dung bài do file `\r\n` làm regex không khớp.

- 16/12/2026 (vòng 4, bài SSO): bài và ảnh cứ ghi “không phải số đo / minh họa”, thừa và gây khó hiểu; bỏ hẳn, đã thành quy tắc ở mục Bài viết và ảnh.

- 17/12/2026 (vòng 5, bài Replay/Reflection): bài phải có phần **Kết luận** tóm lại cho người đọc dễ hiểu như các bài báo bảo mật (tham khảo Bizfly Cloud); đã thành mục “Mục Kết luận” trong `blog-writer`.

- 17/12/2026 (vòng 6, bài Replay/Reflection): thumbnail trừu tượng (ô chữ) bị yêu cầu làm lại, phải thể hiện đủ cả hai vế title bằng hình quen thuộc (tin nhắn “Chuyển 100 đồng” gửi hai lần); bài phải cô đọng, không bỏ ý, vào là hiểu, dẫn dắt không lan man (nội dung kém chất lượng sẽ bị đào thải); hỏi có nên mở bài “Bài viết này của TuanITz.com sẽ giúp bạn…”: không, mở bằng tình huống + định nghĩa có từ khóa; tối ưu SEO theo mục 7-10 của “Để bài được tìm thấy” trong `blog-writer`.

- 17/12/2026 (vòng 7, viết lại bài OAuth): bài cũ thiếu Kết luận, thiếu demo chạy, nguồn là URL trần, ảnh có dòng “không phải số đo”; chủ blog dán bảng chấm 21 câu nội dung hữu ích, bài hụt câu 18 (kinh nghiệm trực tiếp) và 14 (uy tín site); đã thành mục “Bảng tự chấm 21 câu” trong `blog-writer`.

- 17/12/2026 (vòng 8): công cụ chấm SEO báo thiếu Robots Tag, Keywords, Publisher; frontend đã thêm các thẻ này; chủ blog yêu cầu áp dụng quy tắc cho mọi bài đã đăng (mục “Áp dụng quy tắc mới cho bài cũ” trong `blog-writer`).

- 17/12/2026 (vòng 9): công cụ chấm SEO báo thiếu header X-Robots-Tag; đã thêm ở `next.config.ts`. Bài đăng xong phải kiểm đủ: title/meta, h1, alt, JSON-LD, canonical, og:image, robots, googlebot, publisher, keywords, X-Robots-Tag.

- 17/12/2026 (vòng 10, sau PR TypeScript): code còn nhiều comment thừa, giá trị hardcode, dòng dồn nhiều lệnh (`routes/auth.ts`), gọi API bằng fetch; yêu cầu axios + TanStack Query, file config, Prettier/EditorConfig; đã thành mục “Code”.

- 17/12/2026 (vòng 11, bài TLS/SSL): giọng văn phải là chia sẻ kiến thức và kinh nghiệm từ phía người viết, không giảng dạy, không ra lệnh; học cách 200lab làm khối nổi bật (callout nền màu, câu chốt) nhưng dùng tiết chế, không bài nào cũng có; đã thành mục “Khối nhấn” trong `blog-writer`, hỗ trợ cú pháp `> [!TIP]` trong `frontend/src/lib/markdown.ts`.
- 17/12/2026 (vòng 12, bài Agent Readiness): ảnh bìa và sơ đồ tạo xấu vì mình dựng SVG bằng script riêng theo kiểu cũ (nền teal, thẻ bo tròn, chữ sans), trong khi skill `blog-visuals` đã chuyển sang kiểu whiteboard vẽ tay (rough.js); chủ blog yêu cầu đọc lại công cụ mới và vẽ lại từ đầu (trừ ảnh chụp màn hình); đã thành quy tắc “đọc lại `blog-visuals` trước khi vẽ” ở mục Bài viết và ảnh.
- 17/12/2026 (vòng 13, bài Agent Readiness): title không được ghi tên miền công cụ (“isitagentready.com”) vì người đọc chưa biết thì không search; muốn title kiểu quyền lợi “Cách kiểm tra website của bạn có được … đọc”, giữ thuật ngữ ở đầu, dài hơn 55 ký tự cũng được; tiêu đề xuống dòng bình thường, không ép cân bằng; hình vẽ phải đúng chiều chủ ngữ (AI agent đọc site, không phải site đọc agent). Đã sửa mục Title ở `owner-standards` và `blog-writer`, ngưỡng độ dài trong `check-post.ts`.
- 17/12/2026 (vòng 14, bài Chrome P-256): viết bài tin từ link người khác phải tìm nguồn gốc (blog Google) thay vì tin bài thứ cấp; dùng Chrome của chủ blog chụp công cụ kiểm tra làm hình; giải thích “vì sao” nhưng tách rõ lời nguồn và suy luận của mình; liên kết hai chiều: bài mới link bài cũ và bài cũ link ngược (đã thành mục “Liên kết nội bộ hai chiều và bản đồ cụm chủ đề” trong `blog-writer`).
- 17/12/2026 (vòng 15, bài Chrome P-256): văn phong còn nghe như AI; chủ blog chọn giữ skill `vn-humanize` (bỏ `humanizer` tiếng Anh) và đưa vào quy trình `blog-writer` (bước 5b); câu suy luận viết thẳng “Theo mình suy luận là ...” thay vì báo trước “Phần này là mình suy ra”.
- 17/12/2026 (vòng 17, khu quản trị): “giống WordPress” là bản **cổ điển** quen mắt (menu tối, xanh #2271b1, Dashicons, Classic Editor), không phải trình soạn khối hay màu xanh tím của bản mới, và không tự chế kiểu riêng. Trang tĩnh (chính sách, điều khoản) phải sửa được trong admin ở mục “Trang”.
- 17/12/2026 (vòng 18, admin): chữ dính icon (nút flex thiếu gap); tên chuyên mục, thẻ, số bài trông bấm được thì phải dẫn tới danh sách bài đã lọc, có tiêu đề ghi rõ đang lọc gì; chuyển trang hoặc đổi bộ lọc phải có hiệu ứng tải đủ lâu để thấy. Được báo một lỗi giao diện thì quét mọi trang tìm lỗi cùng loại.
- 17/12/2026 (vòng 19, admin): danh sách admin phải phân trang và tìm kiếm ở DB (không lọc ở trình duyệt), ô tìm có debounce; dùng `useAdminList` + `Pager`. Lối vào admin ở menu tài khoản phải ghi đúng tên (“Trang quản trị”): đổi phạm vi tính năng thì sửa cả nhãn dẫn tới nó.

- 19/12/2026 (vòng 29, bài Clean Architecture): chủ blog nói “đọc được rồi chia sẻ lại” thì bài phải ghi rõ nguồn như bài Sync/Async; title không giống title người ta, chốt mục tiêu bài rồi mới suy ra; không lạc đề, một bài chỉ một thông tin chính. Đã ghi vào mục “Viết bài dựa trên tài liệu của người khác” của `blog-writer`.

- 19/12/2026 (vòng 30, bài Clean Architecture): bản đầu lan man, vào ví dụ khi chưa định nghĩa rõ khái niệm và thiếu hình kinh điển của nó (bốn vòng tròn). Bài giải thích khái niệm: định nghĩa gọn, hình quen thuộc của khái niệm (tự vẽ lại) ngay mục 1, giải thích từng phần trong hình, rồi mới tới code; đoạn nào không phục vụ thì cắt.

- 19/12/2026 (vòng 31, bài Clean Architecture): hình nào trên mạng đã có (sơ đồ kinh điển của khái niệm) thì tìm và dùng bản có giấy phép, hạn chế tự vẽ; chỉ tự vẽ khi không có ảnh dùng được.

- 19/12/2026 (vòng 32, bài Clean Architecture): chủ blog quyết định dùng thẳng ảnh sơ đồ gốc của Robert C. Martin (không ghi giấy phép), ghi tác giả và link dưới ảnh; đã báo rủi ro bị yêu cầu gỡ.

- 19/12/2026 (vòng 33, bài Clean Architecture): “cô đọng” không có nghĩa là ngắn. Bài giải thích kiến trúc phải nói kỹ triết lý (vì sao), mỗi phần của khái niệm có định nghĩa và ví dụ code riêng, có ví dụ trước/sau, dài và chi tiết ngang bài 200lab; chỉ cắt chỗ lạc ý, lan man.

- 19/12/2026 (vòng 34, bài Clean Architecture): chủ blog muốn AI khác chấm cấu trúc rồi sửa, lặp đến khi đạt (bản đầu 6,5/10). Đã thành bước 8 của `blog-writer`; toàn bộ sai lầm và cách làm đúng ở mục “Bài giải thích khái niệm, kiến trúc”.

- 19/12/2026 (vòng 35, bài Clean Architecture): câu chữ chưa hợp người nghe (khô, cụt); dùng “nghiệp vụ” thay “luật”, văn nói tự nhiên mà chính xác. Đã ghi ở “Giọng văn” của `blog-writer`.
- 19/12/2026 (vòng 36, nút ↑): bấm lên đầu trang còn chừa một khúc. Nút lên đầu trang phải về đúng `scrollY = 0`, và phải có hiệu ứng trượt lên từ từ (tự chạy bằng `requestAnimationFrame`, giảm chuyển động thì nhảy thẳng).
- 19/12/2026 (vòng 37, nút ↑): một nút tròn nổi góc dưới phải cho cả PC và mobile, có ở mọi trang (trừ admin), trượt lên nhẹ nhàng khoảng 0,9 giây; không đặt thanh cố định “Chia sẻ bài viết” ở đáy màn hình khi đọc bài.
- 19/12/2026 (vòng 38, header như vietnamnet.vn): hàng logo cuộn đi, chỉ ghim hàng chuyên mục; trang bài gạch chân chuyên mục; mobile ở trang bài ẩn hàng chuyên mục và menu đáy, cuộn xuống hiện thanh công cụ đọc (☰, bình luận, chia sẻ, lưu, Aa). Học cách bố trí, giữ màu và font của blog. Không trộn mục của site (Chủ đề, Series, Phỏng vấn, Về mình) với chuyên mục bài viết trong cùng một hàng hay một danh sách. Menu trượt: nút X nằm đúng chỗ nút ☰ (góc trên trái), có hiệu ứng mở và đóng, chia nhóm rõ ràng, danh sách dòng phẳng, không ô nền. Cỡ chữ: bấm Aa hiện thanh trượt, không bấm để xoay vòng mức; không lưu, tải lại trang thì về cỡ mặc định.
- 19/12/2026 (vòng 47, bìa bài Code Mode): bìa chỉ có hai ô chữ “2.500 API → 1.000 token” bị yêu cầu đổi. Bìa về tối ưu/so sánh phải có một ví dụ thực tế (câu người dùng nhờ) và con số trước/sau theo tài liệu gốc, vẽ bằng thanh đúng tương quan để nhìn là thấy giảm bao nhiêu; không bịa ví dụ hay số.
- 19/12/2026 (vòng 48, bìa bài Code Mode): thêm ví dụ và số thì vẫn giữ bố cục bìa chuẩn (tiêu đề lớn bên trái, hai hộp nối mũi tên bên phải, khung chú thích dưới cùng); đổi nội dung, không đổi sang bố cục khác.
- 19/12/2026 (vòng 49, bài Code Mode): title và bìa phải cùng nói đủ điều gây bất ngờ. Trước khi vẽ, liệt kê các ý đó (ở bài này: “MCP đã chết?”, cách dùng MCP kiểu mới, tiết kiệm bao nhiêu token) rồi kiểm từng ý có mặt, chữ lớn, ở cả title lẫn bìa.
- 19/12/2026 (vòng 50, bài Code Mode): title giật tít mà đặt câu hỏi thì không trả lời luôn (“MCP đã chết? Không, …” bị chê), để người đọc tò mò; câu dưới tiêu đề và ảnh bìa cũng không lộ đáp án, đáp án nằm trong bài (khung Tóm tắt).

- 19/12/2026 (vòng 61, Kho repo): nhiều lượt chê giao diện (bố cục lệch website, nền nâu, chữ, icon); đã gom thành skill `blog-design`, đọc trước khi làm giao diện và tự cập nhật vào đó.

- 19/12/2026 (vòng 62, Kho repo): tóm tắt viết hàng loạt chưa đạt. Phải làm mẫu một nhóm cho chủ duyệt trước; quy ước nội dung ở `blog-design`.

- 20/12/2026 (vòng 64, bài Race condition): câu dưới tiêu đề “giẫm lên nhau… kiểm tra và ghi trong một bước” khó hiểu do rút ngắn ý. Viết đủ ý bằng lời thường, có ví dụ.

- 20/12/2026 (vòng 65, bài Race condition): “làm kho âm hay lớp học quá chỗ” không rõ ngữ cảnh. Ví dụ phải nói rõ hệ thống nào và sai ra sao.

- 20/12/2026 (vòng 66, bài Race condition): câu dưới tiêu đề khoảng 280 ký tự “dài quá”. Hai câu, tối đa 160 ký tự, bỏ bớt ý thay vì nén. Thay cho ghi chú “không nén cho vừa 160” trước đó.

- 20/12/2026 (vòng 67, bài Race condition): case study flash sale tự dựng bị chê “chỉ giả lập”. Case study phải là sự cố có thật, có bài gốc (mục “Case study phải là chuyện có thật” của `blog-writer`).

- 20/12/2026 (vòng 68, bài Race condition): ví dụ dùng channel phức tạp khó hiểu; nêu vấn đề mà không đưa code giải. Quy tắc ở mục “Phong cách giải thích đã duyệt” của `blog-writer`.

- 20/12/2026 (vòng 69, bài Race condition): chỉ nêu khái niệm và giải pháp, không cho thấy cách làm thường gặp nên người đọc không thấy khác nhau ở đâu. Mỗi giải pháp phải đặt cạnh cách làm cũ (mục “Phong cách giải thích đã duyệt” của `blog-writer`).

- 20/12/2026 (vòng 71, bài Race condition): sơ đồ so sánh ghi chung chung, không hiểu. Quy tắc ở mục “sơ đồ luồng” của blog-visuals.

- 21/12/2026 (bài Pay2S): hướng dẫn phải làm được cho người mới học; bản đầu nói mở tunnel, IPN, HMAC ngay từ đầu bị chê quá nghiêng về server. Đã thành mục “Bài hướng dẫn: viết cho người mới học” của `blog-writer`.
- 21/12/2026 (bài Pay2S): sapo “server mở đơn ngay khi tiền vào” khó hiểu, “mở đơn” là từ tự đặt. Dùng từ quen: “khách chuyển khoản xong, website tự xác nhận đơn”; đổi cả tên hàm, hình và thông báo. Quy tắc ở “Giọng văn” của `blog-writer`.

- 21/12/2026 (bài Pay2S, vòng 2): “nhận tin báo” nghe cụt, đổi “nhận thông báo chuyển khoản”; bỏ câu “link giới thiệu... giá không đổi” vì khách không cần biết; ảnh chụp màn hình mờ phải chụp lại (dùng zoom hoặc Playwright dsf 2). Quy tắc ở `blog-writer` (Giọng văn) và `blog-visuals` (Lỗi đã mắc). Mỗi chỗ chủ blog sửa tay là một quy tắc phải ghi lại.

- 21/12/2026 (bài Pay2S, vòng 3): “API này chỉ vẽ QR” bị sửa thành “API này tạo ra mã QR cho khách chuyển khoản”. Nói API làm gì thì dùng động từ của việc đó (tạo, gửi, trả về) và nói luôn cho ai dùng; “vẽ” chỉ dùng cho hình do mình vẽ.

- 21/12/2026 (bài robots.txt): hình và bảng ghi “1 được 200, 4 bị 429” người đọc không biết là mã trạng thái HTTP. Mã, ký hiệu phải kèm nghĩa bằng lời, cả trong chữ của hình. Quy tắc ở “Giọng văn” của `blog-writer` (mục “Mã và ký hiệu”).

- 21/12/2026 (bài robots.txt): chữ quan trọng phải in đậm (câu trả lời đầu H2, số liệu, nhãn đầu mục) và trích dẫn nguyên văn phải in nghiêng trong ngoặc kép như 200lab, không làm rối mắt. Quy tắc ở mục “In đậm và trích dẫn trong câu” của `blog-writer`.

- 21/12/2026 (bài robots.txt, vòng cuối): mở bài “chạy thử trên năm cách viết” vô nghĩa với người đọc; không lấy một site ngoài làm ví dụ chính, dùng chính blog; rà cắt bảng lặp, chi tiết thừa. Đã ghi ở “Giọng văn” của `blog-writer`.

- 21/12/2026 (bài robots.txt, thuật ngữ): bài còn nhiều thuật ngữ người mới không biết (User-Agent, request, RFC...). Chủ blog muốn badge nhỏ có dấu ? bấm ra giải nghĩa, có bảng thuật ngữ riêng, lần lặp thì link tới; kiểu gọn (gạch chấm + ? nhỏ). Đã làm tính năng ở nhánh `feat/glossary-terms` và đánh dấu 19 bài; quy tắc viết ở mục “Thuật ngữ” của `blog-writer`.

- 21/12/2026 (bài robots.txt, deploy): đổi tên ảnh thành `-v2` để tránh cache nhưng chỉ sửa đường dẫn ảnh bìa, 7 ảnh thân bài vẫn tên cũ nên lên VPS bị 404. Đổi tên ảnh thì sửa MỌI chỗ dùng nó (thumbnail và `content_md`), rồi sau deploy `curl` từng URL ảnh lấy từ HTML trang bài, tất cả phải 200.

- 21/12/2026 (bài JSONL): giao bản nháp mà chưa chấm điểm, còn hỏi “có chấm không”. Chấm bằng subagent (bước 8 `blog-writer`) là việc luôn làm, không hỏi chủ blog; giao bài phải kèm điểm.

- 21/12/2026 (bài JSONL): `vn-humanize` cũng luôn tự chạy sau khi viết xong, không hỏi và không đợi nhắc (bước 5b `blog-writer`).

- 21/12/2026 (bài JSONL): dừng giữa chừng hỏi “làm tiếp phần ảnh không”. Viết bài là làm hết tới sản phẩm cuối (mục “Giao bài là giao sản phẩm cuối” của `blog-writer`).

- 21/12/2026 (bìa bài JSONL): thumbnail không nêu được JSONL khác JSON, người xem tưởng là JSON thường. Khái niệm dễ nhầm với thứ quen thuộc thì bìa phải đặt hai bên cạnh nhau và tô chỗ khác (mục “Lỗi đã mắc” của `blog-visuals`).

- 22/12/2026 (tính năng bài Facebook): mình tuyên bố “Facebook không có định dạng” chỉ từ thanh công cụ ô soạn, không nhìn bài thật, nên bài nhóm đăng lên mất code. Khẳng định về nền tảng ngoài (Facebook, Zalo…) phải kiểm bằng mắt trên bài thật và thử dán/đăng nháp, rồi mới ghi vào skill. Đã sửa `fb-writer`.
- 22/12/2026 (bài Facebook, lần 2): mình báo “đã thử dán” bằng sự kiện giả lập nên khối code vẫn hỏng khi chủ dán thật. Tính năng sao chép/dán phải thử bằng đúng cơ chế người dùng dùng (clipboard thật + Ctrl+V), không bằng bản giả lập.
- 20/12/2026 (vòng 72, bài Race condition): bảng theo thời gian mất nhiều thời gian mới hiểu, bài gọn thì chưa đủ chi tiết. Cần sơ đồ luồng cho cách cũ, giải thích kỹ, văn nói.



1. Đã mở trang thật bằng trình duyệt (playwright-cli), chụp và xem ảnh, ở sáng và tối, desktop và mobile khi liên quan.
2. Bấm thử mọi nút mới: hover/focus/disabled/đang gửi/lỗi/rỗng; thao tác phá hủy có popup.
3. Dò link nội bộ không 404; trang rỗng/lỗi có gợi ý tiếp.
4. `tsc` và eslint sạch; dữ liệu người dùng được escape.
5. Tài liệu (`_workspace/vps-tuanitz.md`, skill) khớp thực tế sau thay đổi.
6. `git log` không có co-author; commit nhỏ; secret không nằm trong diff.
7. Báo cáo nói rõ cái gì chưa kiểm chứng và rủi ro còn lại.
8. Với bài viết: câu dưới tiêu đề đã qua phép thử ở mục “Câu dưới tiêu đề” của `blog-writer` (người chưa đọc bài hiểu nó là gì, không từ chuyên ngành, không lặp khuôn); đã gọt văn bằng `vn-humanize` (bước 5b của `blog-writer`); title bắt đầu bằng từ khóa chính, slug là từ khóa, mở bài không có câu báo trước tên site, nguồn là hyperlink có tên, có ít nhất một link nội bộ trong thân; có `## Kết luận` đúng mục “Mục Kết luận” của `blog-writer`; mỗi H2 nhiều chữ có hình; thumbnail đạt 3 tiêu chí; không còn câu “chưa chạy thử”, “không phải số đo” hay nhãn `[CẦN ...]` trong nội dung; `content_md` không chứa tiêu đề `#` đầu bài và dòng Meta description; số “Hình n” liên tục và khớp câu dẫn.
- 17/12/2026 (vòng 16, panel admin): yêu cầu “giống WordPress” mà chỉ mượn bố cục thì bị chê; phải đúng bộ icon (Dashicons), bảng màu, kiểu nút/bảng/hộp và thao tác quen tay (menu con, chọn nhiều, thu gọn menu). Khi chủ nói “giống X”, lấy tài nguyên và thông số thật của X (đúng giấy phép) rồi so ảnh chụp, đừng làm bản phỏng theo.
- 19/12/2026 (vòng 20, title và tìm kiếm): title đề phỏng vấn “65 câu hỏi phỏng vấn Hành vi” không ai hiểu là của ngành nào; ô tìm trên site không trả lời được câu hỏi tự nhiên. Chủ blog chốt từ khóa nằm trong 65 ký tự đầu là được; đã thành mục “Title trang và ô tìm kiếm”.
- 19/12/2026 (vòng 21, bài freelance): bài nghề nghiệp mà chèn khối code để tính tiền bị hỏi “có nhầm không”; bài không dạy lập trình thì viết công thức bằng chữ kèm ví dụ, script kiểm tra số để ở `_workspace/`. Người đọc mặc định là dev Việt Nam: title không thu hẹp đối tượng (“quốc tế”) khi chủ không yêu cầu.
- 19/12/2026 (vòng 22, bài DMCA): ý chính chưa rõ, và phần phụ (Tín nhiệm mạng, Bộ Công Thương) bị chia thành từng heading như ý chính. Câu đầu bài phải nói thẳng kết luận chính, các H2 bám theo kết luận đó; phần phụ gộp vào một mục “Gợi ý thêm” ngắn.
- 19/12/2026 (vòng 23, bài DMCA): ảnh chụp màn hình bị chê mờ (chụp qua tiện ích Chrome ra JPEG rộng 1230px rồi nén AVIF thêm lần nữa). Ảnh chụp trang web đưa vào bài phải chụp bằng Playwright với `deviceScaleFactor: 2`, lưu PNG, rồi mới đổi AVIF chất lượng khoảng 80.
- 19/12/2026 (vòng 24, bài DMCA): bản đầu và bản viết lại còn sơ sài, chủ blog muốn chi tiết, đầy đủ, mạch lạc như nguồn gửi; bố cục phải giới thiệu đủ DMCA và dịch vụ rồi mới hướng dẫn; đổi title khi không được yêu cầu bị chê. Đã thành mục “Bài giới thiệu luật, dịch vụ hoặc công cụ” trong `blog-writer`.
- 19/12/2026 (vòng 25): “phàn nàn cái gì thì cứ note vào, tránh bị sau này nữa”. Thành nguyên tắc chung số 6.
- 19/12/2026 (vòng 26, bài DMCA): chưa hài lòng vì phần mở đầu quá ngắn, không có mục tóm tắt giải thích đúng từ khóa người đọc tìm trên Google như các bài đang đứng đầu (mona.media, brandsvietnam). Trước khi viết bài “X là gì” phải đọc 2 bài đứng đầu, học cấu trúc; thêm “Tóm tắt nhanh” và dàn mục theo câu hỏi (mục tương ứng trong `blog-writer`).
- 19/12/2026 (vòng 27, bài DMCA): tóm tắt đầu bài phải là một đoạn văn có dấu hiệu nhận ra (khung nền, nhãn), không gạch đầu dòng, không in đậm cả đoạn, câu ngắn dễ đọc. Đổi trình bày cho nhiều bài thì làm MỘT bài cho chủ chốt trước rồi mới nhân ra.
- 19/12/2026 (vòng 28, câu dưới tiêu đề): “để đỏ là sao”, ít thông tin, đọc xong không hiểu khái niệm là gì; trước đó còn bị chê khô, lặp khuôn. Quy tắc đầy đủ ở mục “Câu dưới tiêu đề” của `blog-writer`; chủ không muốn phải nhắc lại.
9. Với giao diện (trợ năng, WCAG 2.2 AA): đi hết tính năng mới chỉ bằng Tab/Enter/Esc và luôn thấy focus; ô nhập có nhãn hiện trên trang; chữ tương phản 4,5:1, viền ô nhập 3:1 ở cả sáng và tối; không dùng phím tắt một ký tự; không tràn ngang ở 320px; `npx eslint src` không lỗi `jsx-a11y`. Sau deploy đo trang thật bằng cả WAVE (wave.webaim.org) và Lighthouse: WAVE từng đếm lỗi tương phản ở trang Lighthouse chấm 100 (chữ trang trí đang ẩn bằng `opacity: 0`). Thử trình đọc màn hình (NVDA, VoiceOver, TalkBack) khi đổi cấu trúc trang.
- 19/12/2026 (vòng 29, bài Web Accessibility): đoạn code tính tỷ lệ tương phản bị chê “người xem đâu có hiểu và có cần đâu”. Cách làm: chỉ cho người đọc công cụ để dán màu vào, không dán công thức hay code tính. Đo website thì chạy thêm WAVE và Lighthouse, không chỉ axe (WAVE từng bắt lỗi hai công cụ kia bỏ sót).
- 19/12/2026 (vòng 31, bài Web Accessibility): bị chê không cụ thể, không có lý thuyết, chỉ kể cách sửa website của mình. Bài “X là gì” phải phủ lý thuyết của chủ đề trước (định nghĩa, phân loại, chuẩn và các mức, từng nguyên tắc, công cụ, luật); trải nghiệm trên blog này chỉ làm ví dụ ngắn.
- 19/12/2026 (vòng 40, trang bài): cột nút chia sẻ ghim bên trái gây vướng người đọc. Nút chia sẻ và lưu nằm một hàng nút tròn ngay dưới dòng tác giả, ngăn bằng một đường kẻ (như vietnamnet.vn); không ghim nút nổi cạnh thân bài. Nút chia sẻ nhỏ gọn (36px với chuột, giữ 44px trên cảm ứng), rê chuột hoặc focus thì hiện tooltip ở phía trên nút.
- 19/12/2026 (vòng 41, bình luận): người chưa đăng nhập vẫn thấy ô bình luận như thường; focus vào ô thì hiện lớp phủ có “Đăng nhập”, “Đăng ký” và nút đóng (như vietnamnet.vn), không thay ô bằng dòng chữ mời đăng nhập. “Ô bình luận” là đúng ô soạn của người đã đăng nhập (dùng lại `CommentForm`), không dựng một ô trơn khác. Chỗ chưa có bình luận có icon bong bóng thoại cạnh câu mời, canh giữa.
- 19/12/2026 (vòng 42, thanh cuộn): thanh cuộn chỗ mặc định chỗ tự chỉnh nhìn không đồng bộ. Một kiểu duy nhất đặt ở `globals.css` cho mọi vùng cuộn ngang và dọc; không đặt `scrollbar-*` riêng cho từng thành phần (chỉ được ẩn hẳn khi cần).
- 19/12/2026 (vòng 43, popup đăng nhập): popup “Tạo tài khoản” cao hơn popup đăng nhập, có thanh cuộn và ảnh bên bị cắt mép. Các chế độ của cùng một popup giữ nguyên kích thước; ảnh giữ đúng tỉ lệ, không để chiều cao form kéo giãn ảnh.
- 19/12/2026 (vòng 44, chia sẻ trên mobile): dưới lg đã có nút chia sẻ và lưu ở thanh công cụ đọc nên ẩn hàng nút dưới tác giả và khối “Gửi cho đồng đội” cuối bài.
- 19/12/2026 (vòng 45, trang bài): khoảng trống giữa hàng nút chia sẻ và thân bài bị dài (48px); trên desktop để 24px.
- 19/12/2026 (vòng 46, đầu bài trên mobile): dòng tác giả, ngày, phút đọc bị xuống dòng lộn xộn. Đầu bài theo cấu trúc vietnamnet.vn: icon nhà / chuyên mục kèm ngày, tiêu đề, câu dẫn, khối tác giả (ảnh, tên), đường kẻ, rồi nút chia sẻ (desktop). Không lặp tiêu đề bài trong breadcrumb. Cạnh tên chuyên mục có nút sổ xuống để chọn chuyên mục khác (chỉ mobile). Trên PC ít icon, ít mục: chuyên mục in hoa bên trái, ngày bên phải, không icon nhà, mũi tên hay phút đọc; không có dòng “Xem thêm về tác giả” (ảnh và tên đã bấm được); hàng nút chia sẻ giữ đủ Facebook, Zalo, LinkedIn, X, sao chép link, lưu (đã gỡ LinkedIn và X khi chưa được yêu cầu và bị hỏi lại).
- 19/12/2026 (vòng 39, logo footer): logo chưa thẳng mép trái với chữ bên dưới vì PNG có viền trong suốt (8px khi cao 32px); `Logo` bù bằng `-ml-2`. Căn lề phải đo theo nét nhìn thấy, không theo khung ảnh.
- 19/12/2026 (vòng 51, bình luận): lọc từ tục bằng danh sách, không dùng AI; chặn cả bình luận, tô nền đỏ đúng từng từ lỗi ngay trong ô nhập (tô hết một lượt). Phải bắt cả viết tắt Gen Z (cc, lol, clgt…) dù trùng chữ kỹ thuật. Danh sách ở `backend/src/config/bannedWords.ts`, thêm từ thì thêm ca kiểm ở `wordFilter.test.ts`.
- 19/12/2026 (vòng 52, bình luận): nhập hết từ của các repo nguồn. Hai mức: `bannedWords.ts` chặn hẳn; `suspiciousWords.ts` cảnh báo, người viết vẫn gửi được nhưng chờ admin duyệt, chỉ họ thấy ở dạng mờ.
- 19/12/2026 (vòng 53, title): title phải đánh vào mục đích của người đọc (họ muốn làm được gì), không chỉ liệt kê kỹ thuật.
- 19/12/2026 (vòng 54, bìa bài lọc bình luận): chữ bìa bị chê lạ vì đặt halo (viền tối) quanh chữ; bìa để `halo:'none'`. Không liệt kê ngôn ngữ lập trình hay chi tiết kỹ thuật trên bìa; bìa chỉ cần người xem nắm được nội dung bài.
- 19/12/2026 (vòng 55, chấm bài): bài viết phải được chấm **trên 9/10**, 8,5 chưa đạt. Đã sửa bước 8 của `blog-writer`.
- 19/12/2026 (vòng 56, bình luận): bộ lọc áp dụng cho cả admin như người dùng thường (chặn từ cấm, từ nghi ngờ vẫn chờ duyệt), không có ngoại lệ.
- 19/12/2026 (vòng 57, bình luận): không thêm nút riêng cho “gửi chờ duyệt”; nút “Gửi” đổi thành “Vẫn gửi” khi có cảnh báo. Nhãn trạng thái viết gọn (“Chờ duyệt, chỉ bạn thấy”).
- 19/12/2026 (vòng 58, bình luận): bình luận bị từ chối hoặc bị ẩn vẫn hiện mờ cho chính người viết, nhãn “Không được duyệt, chỉ bạn thấy”, để họ biết; người khác không thấy.
- 19/12/2026 (vòng 59, Kho repo): trang để chia sẻ cho cộng đồng phải đẹp ngay từ MVP: thẻ có ảnh bìa, đầu trang có hình ảnh thật (không để nửa trống), có ảnh og:image riêng và nút chia sẻ; bản chỉ có chữ, thẻ trơn bị chê.
- 19/12/2026 (vòng 60, Kho repo): chữ PC đang to thì thu lại; nhãn category dùng “&” thay “và”, ngắn để không xuống hàng, có icon; danh sách dài dùng nút “Tải thêm” thay phân trang; chủ blog quyết định trang Kho repo không ghi dòng nguồn (đã báo rủi ro). Mô tả hàng loạt thì tự tóm tắt bằng agent, không gọi API key của chủ khi chưa được phép.
- 20/12/2026 (vòng 63, cron Kho repo): việc chạy định kỳ không dùng `setInterval` trong API (dính vào restart, lỗi là mất cả lượt, log không giờ). Viết script trong `backend/scripts/`, chạy bằng crontab trên VPS với `flock`, thử lại khi lỗi, log có giờ.

- 21/12/2026 (bài Pay2S): hướng dẫn phải làm được cho người mới học; bản đầu nói mở tunnel, IPN, HMAC ngay từ đầu bị chê quá nghiêng về server. Đã thành mục “Bài hướng dẫn: viết cho người mới học” của `blog-writer`.

- 21/12/2026 (bài Pay2S): sapo “server mở đơn ngay khi tiền vào” khó hiểu, “mở đơn” là từ tự đặt. Dùng từ quen: “khách chuyển khoản xong, website tự xác nhận đơn”; đổi cả tên hàm, hình và thông báo. Quy tắc ở “Giọng văn” của `blog-writer`.

- 21/12/2026 (bài Pay2S, vòng 2): “nhận tin báo” nghe cụt, đổi “nhận thông báo chuyển khoản”; bỏ câu “link giới thiệu... giá không đổi” vì khách không cần biết; ảnh chụp màn hình mờ phải chụp lại (dùng zoom hoặc Playwright dsf 2). Quy tắc ở `blog-writer` (Giọng văn) và `blog-visuals` (Lỗi đã mắc). Mỗi chỗ chủ blog sửa tay là một quy tắc phải ghi lại.

- 21/12/2026 (bài Pay2S, vòng 3): “API này chỉ vẽ QR” bị sửa thành “API này tạo ra mã QR cho khách chuyển khoản”. Nói API làm gì thì dùng động từ của việc đó (tạo, gửi, trả về) và nói luôn cho ai dùng; “vẽ” chỉ dùng cho hình do mình vẽ.
- 21/12/2026 (GEO/SEO, PR #2-#5): chủ blog chốt tên hiển thị tác giả là “Hoàng Tuấn”, tác giả là sinh viên năm 3, cho phép huấn luyện AI (`ai-train=yes`). Bài đã đăng phải có `## Câu hỏi thường gặp` (sinh FAQPage JSON-LD) và đủ link nội bộ; trang mỏng (series rỗng, chuyên mục dưới 3 bài, bộ đề dưới 5 câu) để noindex. Sửa bài hàng loạt thì làm trên DB local trước, so với VPS xem có giống nhau không, chủ blog xem rồi mới đẩy lên; không cho agent sửa thẳng DB production.
- 23/12/2026 (vòng 73, SEO seek2mp4): đo thấy trang chi tiết Kho repo gần như mồ côi (trang danh sách chỉ render link 31 repo, phần còn lại nằm sau nút “Tải thêm” nên bot không bấm) và title sinh từ mẫu bị cắt giữa cụm (“… nhanh hơn vòng”). Đã sửa: trang /kho-repo/tat-ca link tới mọi repo (giữ nút “Tải thêm”). Danh sách dài phải có đường link crawl được tới mọi mục; title sinh tự động phải rà trên dữ liệu thật.
- 23/12/2026 (vòng 74, Kho repo): muốn SEO phân trang nhưng giữ trải nghiệm: nút “Tải thêm” là link thật `?page=n` (JS chặn chuyển trang), không giấu link riêng cho bot (bị coi là spam).
- 23/12/2026 (vòng 75): áp dụng cho MỌI nút “Tải thêm” (trang chủ, Kho repo, AI Templates): dùng `LoadMoreButton` với `href` tới trang thật; danh sách mới có “Tải thêm” cũng phải làm vậy.
- 23/12/2026 (vòng 76, bài deploy Vercel): “nội dung chưa cuốn hút” dù chấm 9,5/10. Người chấm không đo độ hấp dẫn. Quy tắc ở mục “Viết cho cuốn hút” của `blog-writer`; phải đọc `voice-and-patterns.md` và làm bước 2b.
- 23/12/2026 (vòng 77, bài deploy Vercel): bản deploy dùng làm ví dụ là của riêng chủ blog (đã khóa API), bài chỉ hướng dẫn deploy. Không đòi gỡ khóa và không viết bài mời người đọc bấm vào bản đó; lệnh thử trong bài dùng địa chỉ của người đọc.
- 23/12/2026 (vòng 78, bài deploy Vercel): muốn SEO cả từ khóa dài, và hỏi từ khóa của bài là gì. Quy tắc ở bước 2b-2 của `blog-writer`.
- 23/12/2026 (vòng 79, bài mua tên miền): title và bìa chưa đánh vào tâm lý; đưa giá năm hai lên bìa, sapo là lộ quá sớm. Quy tắc ở mục “Title, ảnh bìa, sapo đánh vào tâm lý” của `blog-writer`.
- 23/12/2026 (vòng 80, bài mua tên miền): bài đúng nhưng chưa hay, khó giữ chân. Quy tắc ở mục “Viết cho cuốn hút” của `blog-writer`, mục 8.
