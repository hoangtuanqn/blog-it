---
name: blog-writer
description: Use when writing, rewriting, editing or reviewing a Vietnamese tech blog post (AI, backend, frontend, system design, DevOps, security, tin công nghệ) in an engineer-to-engineer explainer voice that newbies can follow and seniors do not find dull - "X là gì?" explainers, AI/tool news analysis, demo-backed technical articles, "viết blog kỹ thuật tiếng Việt", "review/sửa bài blog IT", bài chuẩn SEO có dẫn nguồn. Kích hoạt cả khi người dùng nói bằng tiếng Việt như viết bài, viết bài blog, viết bài về một chủ đề, bài mới, viết lại bài, sửa bài, review bài, làm bài chuẩn SEO.
---

# Blog Writer (kỹ thuật, tiếng Việt)

## Overview

Viết bài blog kỹ thuật tiếng Việt theo giọng blog tuanitz.com: **một kỹ sư kể lại điều mình đã đọc, đã chạy thử và rút ra, cho người đọc cùng nghề**. Học thuật ở chỗ mọi khẳng định đều có nguồn và con số; dễ hiểu ở chỗ mỗi đoạn trả lời đúng một câu hỏi, có ví dụ đời thường.

**Nguyên tắc lõi:** Trả lời "là gì" sớm (khung Tóm tắt), còn bẫy, con số bất ngờ và cơ chế để trong thân. Fact có nguồn, ý kiến gắn nhãn "mình". Không có số liệu thì nói rõ là không có.

Nguồn khảo sát: nhiều bài blog kỹ thuật tiếng Việt (consistent hashing, context engineering, loop transformer, sandbox AI agent, LLMjacking, Claude Ship...). Ảnh bìa và ảnh minh họa: skill `blog-visuals`.

**Quy tắc nêu nguồn giọng văn:** khi cần nhắc giọng văn đang theo (trong bài, trong chú thích, trong tài liệu), chỉ ghi "tuanitz.com". Không đưa tên blog hay thương hiệu mẫu nào khác vào bài hoặc vào skill.

**Triết lý:** một bài không phục vụ được mọi mức cùng lúc, nên đừng viết "ở mức trung bình". Viết theo **lớp**: mỗi người tự dừng ở độ sâu mình cần (xem "Mỗi section là một lớp"). Viết như viết code: một trách nhiệm cho mỗi đoạn, xóa mọi thứ thừa.

**Tài liệu đọc kèm (đọc đúng lúc cần, không bỏ):**

| File | Đọc khi |
|---|---|
| `references/voice-and-patterns.md` | Mọi bài, trước khi viết: giọng văn thật, 5 công thức tiêu đề, mở bài, bố cục, nhịp câu |
| `references/phong-cach.md` | Bước 1, mọi bài: chọn phong cách (Kỹ thuật, Chia sẻ, Hướng dẫn, Tin), cách đặt chuyên mục và tag |
| `references/loai-bai.md` | Bước 1: đúng mục của loại bài |
| `references/code.md` | Bài có code |
| `references/thuat-ngu-lien-ket.md` | Đánh dấu thuật ngữ, gắn link cụm bài |
| `references/seo.md` | Chọn từ khóa, rà trước khi đăng, làm mới bài cũ |
| `references/reviewer-prompt.md` | Bước 8 |
| `../blog-visuals/references/anh-trong-bai.md` | Lập Visual Plan, chèn ảnh |

## Quy trình

**Trước bước 0, bắt buộc đọc** `references/voice-and-patterns.md` và mục "Viết cho cuốn hút". Đã từng bỏ qua file này và bước 2b, bài đúng nhưng nhạt (bài deploy Vercel, 23/12/2026). Bỏ bước nào thì phải nói với chủ blog.

0. **Chốt người đọc** (hỏi tối đa 1 câu gộp nếu thiếu): một người cụ thể, ví dụ "sinh viên năm 2 biết JS cơ bản" hoặc "dev 2 năm chưa đụng NestJS". Viết cho "bạn của 2-3 năm trước", không viết cho chính mình hiện tại, và giữ mức kiến thức giả định nhất quán từ đầu đến cuối. Không ghi "dành cho cả newbie lẫn expert"; ghi lộ trình: "Bài đi từ cơ bản đến phần nâng cao ở cuối". Câu tả người đọc này là TARGET READER gửi cho reviewer ở bước 8.
1. **Chốt phong cách** theo `references/phong-cach.md` (người đọc không viết code thì dùng Chia sẻ; quy tắc riêng của phong cách thắng quy tắc chung). **Chốt loại bài** (bảng "Loại bài") và **một câu hỏi người đọc muốn được trả lời**. Câu hỏi này thành title và H2 đầu tiên. Đọc mục của loại đó trong `references/loai-bai.md`; bài có code đọc thêm `references/code.md`.
2. **Thu thập nguồn gốc** (docs, paper, bài công bố chính thức, changelog). Ghi lại ngày đăng, version, con số nguyên văn. Không có nguồn thì không viết khẳng định đó.
2b. **Tìm câu hỏi thật của người đọc:** WebSearch cụm từ khóa kèm `site:viblo.asia`, `site:stackoverflow.com`, `site:voz.vn` và xem mục "Mọi người cũng hỏi". Lấy 3-5 câu hỏi nguyên văn để làm H2 hoặc điểm xuất phát của mở bài; chỉ lấy câu hỏi, không chép câu trả lời. Ghi vào brief ngắn. Lấy thêm cụm người ta gõ thật bằng gợi ý của Google (không cần key, không phải API chính thức nên có thể hỏng): `python -I -X utf8 .claude/skills/blog-writer/scripts/suggest.py "<từ khóa> " "cách <từ khóa>"` (đừng dùng `curl` trên Windows: hỏng dấu tiếng Việt). Muốn biết cỡ lượt tìm và độ khó: công cụ miễn phí `ahrefs.com/keyword-generator/?country=vn&input=<từ>` (mở bằng Chrome của chủ blog; chỉ 20 từ đầu, lượt tìm theo khoảng, không cho biết từ đang tăng). Keywords Explorer là bản trả phí. Số này để chọn đề tài, không đưa vào bài.
2b-2. **Từ khóa dài (bắt buộc, chủ blog chốt 23/12/2026):** ngoài một từ khóa chính, chạy `suggest.py` và chọn 3-5 cụm dài có thật (ví dụ "cách deploy website lên vercel", "vercel có free không"), ghi vào brief. Đặt mỗi cụm một lần ở H2, câu hỏi thường gặp hoặc mở bài, viết thành câu tự nhiên, không nhồi. Chỉ chọn cụm bài trả lời được. Không có số lượt tìm thì không gọi là "hot". Khi giao bài, báo từ khóa chính, từ khóa dài và chỗ đặt.
2c. **Google Trends, bắt buộc cho mọi bài mới và bài làm mới** (chủ blog chốt 23/12/2026): mở bằng Chrome của chủ blog `https://trends.google.com/trends/explore?geo=VN&q=<từ 1>,<từ 2>&hl=vi` (không bấm đồng ý cookie). Đỡ tốn token: giao agent `haiku`, đọc bằng chữ (`get_page_text`), chỉ chụp khi chữ không đủ.
   - So 2-4 cách gọi chủ đề; lấy cách gọi được tìm nhiều hơn làm từ khóa title. Tránh từ đa nghĩa (`render`).
   - Tìm riêng từ khóa chính, cuộn tới “Cụm từ tìm kiếm có liên quan” (mục Gia tăng): cụm nào đúng ý bài thì thành H2 hoặc câu hỏi thường gặp, cụm lạc đề thì bỏ.
   - Cụm dài quá ít người tìm sẽ ra đồ thị răng cưa về 0: không kết luận từ đó, dùng từ ngắn hơn.
   - Số là tương đối (0-100), không phải lượt tìm; không đưa vào bài. Báo cho chủ blog đã so từ nào, kết quả ra sao.
3. **Nếu bài thuộc loại demo** (chỉ khi chủ đề là lập trình): chạy thật, ghi lại môi trường (ngôn ngữ + version, OS/arch), input, output. Số trong bài là số chạy ra, không làm tròn đẹp.
4. **Chốt 1: dàn ý, tiêu đề, Visual Plan.** Chưa xong ba thứ này thì chưa viết thân bài.
   - Khung H2 theo loại bài, mỗi H2 một câu hỏi con đứng độc lập, thứ tự mở dần (mục 12 của `voice-and-patterns.md`).
   - **3 tiêu đề theo 3 góc khác nhau** (ví dụ nghịch lý, con số, nỗi đau; mục 10), tự chấm từng cái bằng 3 câu hỏi ở đó rồi mới chọn 1.
   - **Visual Plan**, mỗi ảnh một dòng: ảnh gì, dưới H2 nào, giúp người đọc thấy gì, tự vẽ hay lấy ảnh có giấy phép; thêm một dòng cho bìa (từ khóa và một chi tiết tương phản). Không điền được "giúp thấy gì" thì bỏ ảnh. Không đợi viết xong mới chèn.
5. **Viết** theo "Giọng văn", "Cấu trúc đoạn" và mục 11-13 của `voice-and-patterns.md`. Đánh dấu thuật ngữ và gắn link cụm bài theo `references/thuat-ngu-lien-ket.md`.
5b. **Gọt văn bằng skill `vn-humanize`** (bắt buộc, cho cả bài mới lẫn bài sửa; **luôn tự chạy ngay sau khi viết xong, không hỏi và không đợi chủ blog nhắc**, chủ blog chốt 21/12/2026; giao bài kèm báo đã chạy): đọc `.claude/skills/vn-humanize/SKILL.md` rồi làm theo chế độ Sửa trên bản nháp: chạy `python -I -X utf8 .claude/skills/vn-humanize/scripts/quet-dau-vet.py <bản-nháp.md>` (trên Windows phải có `-X utf8`, `PYTHONIOENCODING` bị `-I` bỏ qua nên in tiếng Việt báo lỗi mã hóa), đọc bảng mẫu `references/cac-mau-dau-vet-ai.md`, sửa, chạy `references/bang-tu-kiem.md`, rồi `python -I -X utf8 .claude/skills/vn-humanize/scripts/kiem-tra-so-lieu.py <bản-trước> <bản-sau>` để chắc không thêm bớt số hay tên. Lưu bản trước vào `_workspace/<slug>-draft-vN.md` để so sánh. Quy tắc của blog thắng khi mâu thuẫn với skill: giữ `## Kết luận`, câu hỏi ngắn hướng tới người đọc, định nghĩa "**X là** ...", hình, bảng và dấu `"` trong chú thích ảnh. Báo `quet-dau-vet.py` bắt nhầm các chỗ đó thì bỏ qua, nhưng phải đọc từng chỗ bị báo. Không được bịa chi tiết, kế hoạch hay trải nghiệm cá nhân để câu nghe "người" hơn (đã từng bịa câu “mình sẽ chạy SSL Checker ngay tuần này”).
6. **Đối chiếu nguồn:** mở lại từng nguồn đã dẫn (WebFetch hoặc agent `web-fetch`, model `haiku`) và xác nhận mỗi con số, ngày, tên version có trong trang đó; không tìm lại được thì sửa theo nguồn hoặc bỏ. Số từ demo thì chạy lại khối code trích trong bài.
7. **Chốt 2: Pre-Review Gate.** Chưa đạt đủ thì chưa gọi reviewer.
   - `node .claude/skills/blog-writer/scripts/check-post.ts <bản-nháp.md> --keyword "<từ khóa chính>" --slug <slug> --links` (`--links` gọi thử mọi link ngoài: 404 là FAIL): **0 FAIL**, đã xem từng WARN.
   - `quet-dau-vet.py` dưới ngưỡng và đã đọc từng chỗ bị báo (không cần về 0).
   - `kiem-tra-so-lieu.py` chỉ so bản trước và sau `vn-humanize`; sửa theo reviewer sẽ thêm số hợp lệ.
   - Mọi ảnh đã render và qua Visual QA trên PNG (skill `blog-visuals`).
   - Tự kiểm bằng checklist cuối file.
8. **Chốt 3: reviewer độc lập và vòng sửa** (bắt buộc với bài mới và bài viết lại, **tự chạy, không hỏi**, chủ blog chốt 21/12/2026; giao bài kèm điểm):
   - Gọi đúng theo mục "Cho người gọi" của `references/reviewer-prompt.md`: đường dẫn bản nháp, TARGET READER, các PNG. Không kèm điểm mong muốn, điểm tự chấm hay giải thích.
   - **Đạt = từ 9,0/10 và 0 lỗi sai sự thật** (chủ blog chốt 23/12/2026).
   - `CHƯA ĐẠT`: sửa theo thứ tự Fact, rồi Hook/Structure/Retention, rồi Style/Visual. Sửa chỗ nào đọc lại 2-3 câu liền kề chỗ đó. Chạy lại `check-post.ts`, rồi `SendMessage` cho chính agent đó.
   - Tối đa **3 vòng** chấm lại. Vẫn chưa đạt thì dừng, báo chủ blog điểm từng vòng và lỗi còn lại.

## Giao bài là giao sản phẩm cuối (chủ blog chốt 21/12/2026)

“Viết bài” nghĩa là làm hết, chủ blog chỉ đọc bản cuối: viết, kiểm nguồn, chạy demo, `vn-humanize`, chấm điểm bằng subagent đến khi đạt (hoặc hết 3 vòng thì báo điểm thật), ảnh trong bài, thumbnail và bìa, đẩy vào DB local, mở trang thật xem. Không dừng giữa chừng để hỏi “làm tiếp không”, không giao nháp kèm danh sách việc còn lại. Chỉ dừng hỏi ở việc không hoàn tác được hoặc ra ngoài (deploy lên VPS khi chủ chưa nói đăng/OK, đổi schema, force push) và khi đầu vào thiếu ý chính hoặc nguồn.

## Trước khi viết: chốt đầu vào, không chắc thì hỏi (chủ blog chốt 19/12/2026)

Rút ra từ bài Clean Architecture phải viết lại nhiều lần.

**Chốt được bốn thứ này rồi mới viết:**
1. **Một ý chính**, nói được trong một câu (“đọc xong người đọc hiểu/làm được …”).
2. **Người đọc** đã biết gì, chưa biết gì.
3. **Độ sâu:** giới thiệu nhanh hay giải thích kỹ kèm ví dụ.
4. **Nguồn:** chủ blog đọc ở đâu, của ai, link nào.

**Phải hỏi lại trước khi viết** khi: đầu vào lan man hoặc có nhiều ý ngang nhau; không xác định được ý chính; chủ blog nhắc một nguồn hay bài mẫu mà trong phiên không có; thiếu tác giả hoặc link nguồn. Gộp thành một lần hỏi, kèm 2-3 phương án ý chính mình đề xuất để chủ chọn. Đầu vào đã rõ thì làm luôn, chỉ nói ý chính đã chọn ở báo cáo.

**Câu lệnh ngắn hai nghĩa** (“đăng lại đi” là đăng lại ảnh hay đăng bài): làm theo nghĩa hoàn tác được và nói rõ đã hiểu thế nào. Chỉ deploy khi chủ nói rõ.

## Loại bài và khung H2

| Loại | Dấu hiệu | Khung H2 (theo thứ tự) |
|---|---|---|
| **Giải thích khái niệm** ("X là gì?") | Kỹ thuật cần hiểu từ gốc | Vấn đề khi không có X → X là gì (định nghĩa + nguồn gốc) → cơ chế → demo/số liệu → đánh đổi → khi nào không cần X và sai lầm hay gặp |
| **Tin + phân tích** | Hãng vừa ra tính năng, model, chính sách | X là gì và công bố ngày nào → thành phần/tính năng → giá, điều kiện, giới hạn → rủi ro hoặc điểm lạ → có nên dùng lúc này |
| **Deep dive + demo** | So sánh, kiến trúc, bảo mật | Câu hỏi gốc → nền tảng → bằng chứng/đo đạc → giới hạn → lựa chọn của mình → checklist hành động |

**Không trộn loại bài (Diátaxis).** Mỗi bài có MỘT loại chủ đạo: *explanation* (hiểu vì sao: logic, bối cảnh, đánh đổi), *tutorial* (học bằng làm: chỉ có bước hành động, không giảng lý thuyết giữa chừng), *how-to* (giải một việc cụ thể: các bước ngắn, giả định đã có nền), *reference* (tra cứu: đầy đủ, khô, theo cấu trúc đối tượng). Bài explanation mà cần hướng dẫn cài đặt dài thì link sang bài khác, đừng nhét vào.

Mọi loại bài đều kết bằng: `## Câu hỏi thường gặp` (sinh FAQPage JSON-LD; chủ blog chốt 21/12/2026) → `## Kết luận` (tóm lại + bullet Cần nhớ + lựa chọn của mình và điều kiện áp dụng, xem mục "Mục Kết luận") → `## Đọc thêm` (link nội bộ, mỗi link một dòng nói vì sao nên đọc; không có bài liên quan thật thì bỏ mục) → `## Nguồn tham khảo`.

Quy tắc riêng của từng loại (hướng dẫn, dịch vụ, case study, bài dựa trên nguồn người khác): `references/loai-bai.md`.

## Tiêu đề

- **Bài hướng dẫn nhận, đăng ký ưu đãi: title nói thẳng việc** (“Hướng dẫn nhận tài khoản X free 1 tháng”), không gắn mẹo sau dấu hai chấm (“...: đổi 3 seat thành 1 trước khi mua” bị chê giống AI, 25/12/2026).

- **Hai vế:** thuật ngữ hoặc từ khóa chính, và lực kéo (quyền lợi, nghịch lý, con số, chi tiết lạ, nỗi đau). Viết như câu người ta gõ. 5 công thức và 3 câu tự kiểm: mục 10 của `voice-and-patterns.md`.
- **Độ dài** 55-75 ký tự, tối đa 80; từ khóa chính nằm trong 65 ký tự đầu (Google cắt phần sau).
- **Không ghi** tên miền hay tên công cụ ít người biết (để ở meta, lede, thân bài). Khái niệm không gắn ngôn ngữ thì không liệt kê tên ngôn ngữ.
- **Chỉ hứa điều bài chứng minh được.** Tiêu đề dạng câu hỏi giật thì không tự trả lời; sapo và bìa cũng không lộ đáp án.
- Người đọc mặc định là dev Việt Nam: tiêu đề không tự thu hẹp đối tượng (ví dụ thêm “quốc tế”).
- Chủ blog không chê tiêu đề thì giữ nguyên khi viết lại thân bài.

**Title, ảnh bìa, sapo đánh vào tâm lý, chưa lộ “mặt trái”** (chủ blog chốt 23/12/2026, bài mua tên miền: ghi “từ năm hai gia hạn 278.379đ” ngay trên bìa và sapo làm người đọc nguội trước khi vào bài):

- Title và bìa đánh vào nỗi tiếc tiền, sợ hớ hoặc tò mò (“đừng vội trả 300K”), không chỉ tả giá; phép ví von nhẹ (“2 ly trà sữa”) là chưa đủ.
- Hạn chế, giá gia hạn, điều kiện để trong thân bài, gợi mở bằng một câu (“trước khi trả tiền, xem mục 4”) để giữ chân. Sapo cũng không lộ mặt trái hay điều kiện.
- Không được gây hiểu lầm: giá khuyến mãi luôn kèm “năm đầu”, và hạn chế phải xuất hiện **trước bước trả tiền**.

## Câu dưới tiêu đề (sapo = `lede`) và meta description

Người đọc dùng nó để quyết định “chuyện này có liên quan tới mình không?”. Viết cho người **chưa đọc bài và chưa biết khái niệm**. `lede` và `meta_description` giống hệt nhau.

**Khuôn (2 câu, hoặc 1 câu có dấu hai chấm; 120-160 ký tự):**

1. **Thuật ngữ + nghĩa bằng lời thường.** Mở bằng tên chủ đề.
2. **Một hậu quả hoặc lợi ích cụ thể, nói rõ hệ thống nào,** có con số nếu bài có số thật.
3. **Tùy chọn: một chi tiết người đọc không ngờ** (“log không báo gì”). Cách giải để trong thân bài. Quá 160 ký tự thì bỏ ý này trước, ý 1 và 2 luôn giữ.

Mẫu chủ blog đã chốt (bài Race condition, 127 ký tự): “Race condition là lỗi chỉ lộ ra khi đông người cùng thao tác: kho còn 10 chiếc tai nghe mà shop nhận 100 đơn, log không báo gì.”

- Ý 1 và 2 nằm trong **120 ký tự đầu** (màn hình nhỏ cắt sớm hơn); ý 3 rơi sau mốc đó được.
- Thừa chữ thì **bỏ bớt ý**, không nén, không viết tắt. Đã bị chê: nén (“giẫm lên nhau… kiểm tra và ghi trong một bước”), thiếu ngữ cảnh (“kho âm hay lớp học quá chỗ”), khoảng 280 ký tự (“dài quá”).
- Title, sapo, ảnh bìa chia việc: title đã nói cách làm thì sapo nói triệu chứng, không nói lại. Title đã gói luôn định nghĩa thì ý 1 viết thật ngắn bằng từ khác, dành chỗ cho ý 2.
- Bài tin: chuyện gì xảy ra, với ai, từ khi nào. Title dạng câu hỏi giật tít thì sapo không lộ đáp án.

**Không viết:** từ chuyên ngành chưa giải thích (PKCE, OIDC, idempotency, nonce, token, index; còn database, log, request, app thì dùng được); tiếng lóng chỉ người đã đọc mới hiểu; “Bài này giúp bạn…”, “Đọc xong, bạn…”; cảnh dẫn dắt đứng trước thuật ngữ; danh sách tên phiên bản; khuôn mở giống hệt bài khác; con số hay hậu quả bài không chứng minh.

Bằng chứng cho khuôn này: mục "Vì sao sapo viết theo khuôn đó" của `references/seo.md`.

**Tự thử:** đọc riêng sapo, trả lời được (a) nó là gì, (b) hỏng ở hệ thống nào và hỏng ra sao, hoặc được lợi gì, (c) muốn biết thêm điều gì. Đặt cạnh sapo các bài khác để soát lặp khuôn. Chủ blog chưa chắc ưng thì đưa 3 phương án: nêu triệu chứng, nói thẳng với người đọc, đặt câu hỏi.

Khuôn này (chốt 20/12/2026) **chỉ áp dụng cho bài viết mới**; chủ blog không cần sửa sapo các bài đã đăng.

## Đoạn tóm tắt đầu bài và đánh số mục (chủ blog chốt 19/12/2026)

Đầu `content_md` là khối `> [!SUMMARY]` (khung có nhãn “Tóm tắt”, chữ thường, câu ngắn) chứa MỘT đoạn văn thường như sapo báo, mở bằng một câu tình huống hoặc hệ quả người đọc nhận ra, rồi “**X là** …” và ý chính (chủ blog chốt 23/12/2026; bẫy, con số bất ngờ để trong thân; cần dấu hiệu khung nền để người đọc nhận ra); không gạch đầu dòng bên trong (chủ blog chê phức tạp). Các H2 đánh số 1..n (bài phong cách Chia sẻ không đánh số), trừ Câu hỏi thường gặp, Kết luận, Đọc thêm, Nguồn tham khảo.

Mẫu chủ blog đã chốt (bài `dmca-la-gi`): không giới hạn độ dài, bài cần bao nhiêu ý thì viết bấy nhiêu (chủ blog chốt 19/12/2026), mỗi câu vẫn ngắn; chỉ in đậm cụm “X là”; không gạch đầu dòng; khung này không tính vào giới hạn callout và câu chốt. Đoạn ngay sau khung vẫn phải chứa từ khóa chính (`check-post.ts` tính cả chữ trong khung nên không tự bắt được lỗi này). Đổi kiểu trình bày cho nhiều bài: làm một bài cho chủ chốt trước.

## Viết cho cuốn hút (chủ blog góp ý 23/12/2026: đúng mà nhạt)

Áp dụng trước khi viết, rồi soát lại trước khi chấm. Khuôn cụ thể: mục 10-12 của `voice-and-patterns.md`.

1. **Chốt ý định tìm kiếm:** hiểu (giải thích), làm (hướng dẫn từng bước), chọn (so sánh), sửa lỗi (triệu chứng → cách sửa). Dạng bài theo ý định đó.
2. **Câu đầu là một cảnh người đọc đã gặp**, có vật cụ thể (link `localhost` gửi bạn bè không mở được), hoặc một số đo thật của mình. Không mở bằng "Bạn có một dự án và muốn...".
3. **Cho xem thành quả trước:** bài hướng dẫn đặt ảnh kết quả cuối ngay mở bài, rồi mới tới bước 1.
4. **Có mục "hỏng thì làm sao":** lấy lỗi thật từ bước 2b (diễn đàn, tài liệu xử lý lỗi), dạng bảng triệu chứng → việc cần kiểm. Đây là phần người đọc quay lại.
5. **Mỗi bước kết bằng dấu hiệu đã đúng** (bạn sẽ thấy gì) ở những bước dễ lạc.
6. **Nhịp:** đoạn ngắn, xen câu ngắn; không để 3 mục liền nhau cùng khuôn "câu đậm, ảnh, giải thích".
7. **Kết bằng việc làm tiếp** cụ thể, không chỉ tóm tắt.
8. **Viết như dắt người đọc đi, không như bảng tra cứu** (chủ blog chê 23/12/2026, bài mua tên miền): mở bằng nghịch lý có số (cùng một thứ, hai giá), mỗi mục mở ra một câu hỏi khiến người ta đọc tiếp, mỗi ý nói một lần (bảng và FAQ không kể lại nhau; chỉ Kết luận được tóm lại), bỏ đoạn rào đón. Đủ ý nhưng ngắn.

9. **Số trong ví dụ phải sát thực tế** (chủ blog chốt 24/12/2026, bài RAG): ngày phép, lương, giá lấy theo mức các công ty thật hay dùng và đúng luật (kiểm nguồn), không chọn số cho kịch tính. Ví dụ công ty nội bộ dùng “MST Software” khi chủ yêu cầu, ghi “trong ví dụ này” trong thân bài; **bìa/thumbnail không ghi “ví dụ”** (người lướt không cần).

10. **Bài mẹo, lời khuyên: ngắn, dễ hiểu, một ý** (chủ blog chốt 25/12/2026, bài báo giá: bản dài nhiều nghiên cứu bị chê “dở”): bám đúng ý chủ đưa (ví dụ video họ gửi), khoảng 800-1.100 chữ, mở và đi theo một kịch bản đời thường (ai nhắn, mình trả lời sao, họ đáp gì), một mẫu câu trả lời; nghiên cứu chỉ để giải thích tâm lý, mỗi ý một câu, không lan. Video mạng xã hội chỉ là cớ viết thì không gắn link, ghi “mình vô tình xem được một video”.

Không câu kéo: không hứa điều bài không chứng minh, không bịa số hay chuyện.

## Cấu trúc đoạn

- **Mở bài:** Hook, Open Loop, Promise (mục 11 của `voice-and-patterns.md`), đặt dưới khung Tóm tắt, tối đa 3 câu, có từ khóa chính. Không "Trong bài này, mình ...". Bài tin: sự kiện và ngày trước, rồi câu hỏi gợi tò mò.
- **Mỗi H2 = một câu hỏi con**, chứa từ khóa: "Virtual node giúp chia tải đều hơn trên ring", "Vì sao billing alert luôn đến trễ hơn kẻ trộm". **Câu đầu tiên dưới H2 trả lời thẳng H2** rồi mới giải thích. Câu cuối mục bắc cầu sang mục sau (mục 12).
- **Đoạn văn:** một ý, theo mục 13 của `voice-and-patterns.md` (tối đa 3 câu, câu trên 30 từ thì tách). Không bullet thay cho lập luận; bullet chỉ cho danh sách đồng cấp (mốc nghiên cứu, bước checklist), mỗi bullet bắt đầu bằng **tên riêng + dấu hai chấm**.
- **Mỗi section là một lớp** (một khái niệm mỗi section): (1) kết luận một câu ở đoạn đầu; (2) cơ chế kèm ví dụ thật (code chỉ khi chủ đề là lập trình); (3) vì sao và đánh đổi; (4) tùy chọn, khối **"Đào sâu"** có nhãn rõ cho edge case, internals, hiệu năng, để newbie bỏ qua được và senior nhảy thẳng vào. Khối "Đào sâu" dài hơn thân bài thì tách thành bài riêng. Mỗi section khoảng 150-300 từ.
- **Hook:** nếu có lỗi hoặc triệu chứng ai cũng từng gặp (`CORS error`, `N+1 query`, deploy xong mà env trống) thì mở bằng nó. Người chỉ cần định nghĩa đọc khung Tóm tắt là đủ; cách sửa, cái bẫy để trong thân.
- **Ví dụ code từ thứ dev thực sự viết** (controller, service, hook), không dùng ví dụ giả kiểu Animal/Dog. Mỗi block chứng minh một luận điểm, không chỉ show cú pháp. Ẩn dụ chỉ ngắn, phục vụ một ý; cấm ẩn dụ kéo dài nhiều đoạn.
- **Bảng** cho so sánh từ 2 đối tượng x 3 tiêu chí trở lên, dẫn bằng câu "Gom lại thành bảng cho dễ nhìn:".
- **Ảnh/sơ đồ:** chú thích ngay dưới nói người đọc nên nhìn vào đâu. Chỉ thêm "Nguồn ảnh: tên bài, tên tổ chức." khi ảnh lấy từ bên ngoài (trích, chụp lại, vẽ lại từ hình của người khác); ảnh có sẵn tải từ web phải theo `blog-visuals/references/anh-trong-bai.md` (giấy phép + tác giả + URL). Ảnh/sơ đồ/biểu đồ mình tự tạo, kể cả từ số đo của chính mình, thì không ghi nguồn.
- **Code:** chỉ dùng khi chạy được thật (khái niệm không gắn ngôn ngữ thì làm theo `references/code.md`), trọn vẹn, comment bằng tiếng Anh nói *vì sao*. Sau code luôn có đoạn "Kết quả chạy": bảng hoặc số, rồi diễn giải 1-2 câu.
- **Chỉ bài có chủ đề là lập trình mới đưa code vào** (chủ blog chốt 29/12/2026, 5 bài chữ ký số bị bảo bỏ hết code). Tự hỏi: người đọc tìm từ khóa này có định viết code không? Không thì bỏ hẳn khối code, dòng lệnh, tên hàm, mã lỗi, số byte, “mình chạy bằng Node.js…”, và thay bằng ví dụ đời thường, bảng tình huống, hình. Từ như API, webhook, database cũng nói bằng lời thường (“mật khẩu kết nối”, “thông báo tự động”). Rule này thắng mọi mục yêu cầu demo, code trong skill.
- **Chỉ chèn thứ hợp loại bài và người đọc** (code, bảng, callout, hình): bài nghề nghiệp, thu nhập, kỹ năng mềm, thủ tục, dịch vụ cho doanh nghiệp không có khối code; công thức viết bằng chữ, thư mẫu viết thành trích dẫn. “Dấu vết trải nghiệm” không phải lý do nhét code.
- **Đánh đổi:** mục riêng nói cái giá (latency, chi phí, độ phức tạp). Không bài nào chỉ có ưu điểm.
- **Kết:** mục `## Kết luận` theo mục "Mục Kết luận" bên dưới; phần cuối là đoạn quyết định dạng "Mình chọn A khi ..., còn khi ... thì mình giữ B", lặp lại con số then chốt từ demo hoặc nguồn.
- **Meta description:** xem mục “Câu dưới tiêu đề”.

## Giọng văn

- **Chia sẻ, không giảng dạy:** kể kiến thức và kinh nghiệm của mình, không ra lệnh cho người đọc.
- **Ngôi xưng:** "mình" (tác giả), "bạn" hoặc "nhiều bạn" (người đọc), "chúng ta" khi cùng làm demo. Không dùng "tôi", "quý độc giả", "chúng tôi".
- **Từ đệm mềm:** "nha", "nhé", "cùng ... xem" xuất hiện **tối đa 1-2 lần mỗi bài**, ở cuối đoạn mở bài hoặc trước khối code. Ví dụ: "Chúng ta thử xem đoạn code dưới đây nha:". Quá nhiều sẽ mất độ tin cậy.
- **Phân biệt fact và ý kiến bằng từ khóa cố định:**
  - Fact: "Theo bài báo ... của ...", "Theo tài liệu chính thức", "Anthropic viết rằng ...".
  - Suy luận: "Theo mình suy luận là ...", "mình đoán", "mình suy ra" kèm lý do. Gắn nhãn ngay trong câu chứ không báo trước kiểu “Phần này là mình suy ra, X không viết vậy” ("bài gốc không ghi năm, nhưng đăng tháng 10/2026 nên mình suy ra là 2026").
  - Quan điểm: "Theo mình", "Mình chọn ... khi ...".
- **Thuật ngữ:** giữ nguyên tiếng Anh cho thuật ngữ kỹ thuật (hash ring, virtual node, context window, harness, KV cache). Lần đầu xuất hiện gắn giải nghĩa: "attention budget, tức ngân sách chú ý hữu hạn của model". Dùng mẫu "tức", "gọi là", "hay còn gọi".
- **Ví dụ đời thường** cho khái niệm trừu tượng, mở bằng "Bạn có thể hình dung ... giống như ...". Một ví dụ cho mỗi khái niệm khó, không chồng nhiều ví dụ.
- **Số liệu:** dấu phẩy thập phân, dấu chấm hàng nghìn (79,7%; 100.000 key; 0,0336 USD). Ngày dạng 23/11/2026. Luôn kèm đơn vị và điều kiện đo.
- **Nói thẳng giới hạn:** "Đây là số nội bộ của đội Claude Code, không phải kết quả đo trên khách hàng bên ngoài." Một bài tốt có ít nhất một chỗ nói "cái này chưa chứng minh được / nguồn không nói" (giới hạn của bằng chứng, khác với việc mình chưa kiểm tra).
- **Dẫn dắt trước, gọi tên sau** (chủ blog chê 24/12/2026, bài RAG: “tự nhiên ném một thuật ngữ”): trước mỗi thuật ngữ mới đi đúng thứ tự (1) tình huống người đọc đang gặp, (2) cách hiện có vướng ở đâu, (3) ý tưởng giải bằng lời thường, (4) rồi mới “việc đó gọi là **X**”. Áp cho cả heading: không mở mục bằng “X là gì?” hay một dãy tên tiếng Anh khi đoạn ngay trước chưa làm người đọc thấy cần X. Ngoại lệ: từ khóa của title và khung Tóm tắt. Soát: đọc câu ngay trước mỗi thuật ngữ, người mới có đang chờ câu trả lời đó không.
- **Một khái niệm một tên:** đã gọi là "request" thì đến hết bài không lúc "call", lúc "hit". Đơn giản hóa nhưng phải đúng; chỉ gần đúng thì nói rõ là gần đúng.
- **Viết như xóa code:** bản cuối thường ngắn hơn nháp đầu 20-30%. Mỗi đoạn tự hỏi "đoạn này giúp người đọc hiểu hoặc làm được gì?"; không trả lời được thì xóa. Cắt qualifier ("khá là", "có thể nói là", "thực ra thì", "về cơ bản thì") và câu báo trước ("ở phần tiếp theo chúng ta sẽ tìm hiểu..."): vào việc luôn. Câu quá khoảng 30 từ thì tách. Ưu tiên chủ động, động từ cụ thể. Hài hước chỉ khi phần giải thích đã rõ.
- **Nói thẳng cái gì là sai:** cách làm sai thì gọi đúng tên là sai (có thể kể lỗi mình từng gặp hoặc niềm tin sai phổ biến), và nêu khi nào không nên dùng. Khẳng định phải có bằng chứng người đọc tự kiểm chứng được (code chạy được, số đo, link tài liệu chính thức); không chắc thì tra nguồn; không tra được thì bỏ khẳng định đó và báo chủ blog trong chat, không viết "mình chưa kiểm chứng" vào bài.
- **Không nhắc tên ngôn ngữ khi khái niệm không gắn với ngôn ngữ nào:** title, meta description, mở bài và kết không liệt kê "JS, TS, Python, PHP..." (UUID, hashing, cache, phân trang... là lý thuyết, ngôn ngữ nào cũng làm được). Tên ngôn ngữ chỉ xuất hiện ở khối code và dòng ghi phiên bản runtime; chỉ đưa vào title/meta khi bài thật sự về một ngôn ngữ hay framework cụ thể.
- **Không dùng:** lời chào sáo ("Trong thế giới công nghệ ngày nay..."), cường điệu ("cách mạng", "đột phá", "siêu"), emoji, câu cảm thán, kết bài kêu gọi chung chung ("Hy vọng bài viết hữu ích").

- **Dùng từ dân IT quen:** viết “nghiệp vụ” (business logic), không viết “luật”, “luật nghiệp vụ”; quy tắc kỹ thuật thì gọi là “quy tắc” (chủ blog chốt 19/12/2026).

- **Gọi sự việc bằng từ người đọc và khách hàng vẫn nói** (chủ blog chốt 21/12/2026, bài Pay2S): “xác nhận đơn”, không “mở đơn”, “kích hoạt đơn”; “khách chuyển khoản xong”, không “tiền vào”, “đơn được cấp”. Từ mình tự đặt khi làm code (`activateOrder`, “mở”) không được lọt vào sapo, title, hình và thông báo; đặt tên hàm cũng theo từ quen (`confirmOrder`). Viết xong, đọc riêng sapo và hỏi: khách của shop có nói vậy không?

- **Câu nghe thoáng, dùng từ ghép đầy đủ** (chủ blog chốt 21/12/2026): “nhận thông báo chuyển khoản”, không “nhận tin báo”; không cụt hay nén chữ (“tin báo tiền vào”). Gọi sự việc bằng đúng tên nó: thông báo chuyển khoản, xác nhận đơn.
- **Giới hạn của công cụ thì nói “không hỗ trợ”**, không nói “chịu”, “chịu luôn” (chủ blog chốt 23/12/2026); áp cho cả bài Facebook.
- **Mã và ký hiệu phải kèm nghĩa bằng lời** (chủ blog chốt 21/12/2026, bài robots.txt): người đọc không biết `200`, `429`, `403` là gì. Lần đầu nhắc một mã trạng thái, tên header hay viết tắt thì nói nghĩa ngay (“mã lỗi 429, nghĩa là gửi quá nhiều request”). Trong bảng, log và hình, ghi kết quả bằng lời (“được đọc”, “bị từ chối”) và để mã trong ngoặc; không viết “1 × 200, 4 × 429” hay “1 được 200” trần trụi. Chữ trên hình còn phải tự đọc hiểu được khi không có bài bên cạnh.
- **Mở bài nói người đọc nhận được gì, không kể mình đã làm gì** (chủ blog chốt 21/12/2026): “chạy thử trên năm cách viết, kể cả Next.js 16” vô nghĩa với người đọc; viết “code có sẵn cho Node, Python, PHP, Nginx và Next.js, bạn chọn đoạn hợp với server của mình”. Phiên bản, số lần thử để ở chỗ có kết quả.
- **Ưu tiên ví dụ từ chính blog, ít dựa vào site khác** (chủ blog chốt 21/12/2026): trang ngoài chỉ là chuyện tình cờ gặp thì nhắc một lần, không đặt tên trang vào heading, không dựng cả mục quanh nó. Bài cấu hình/kỹ thuật nên có ví dụ từ chính tuanitz.com (viết dạng “mình chọn”, chỉ nói “đã chạy” khi đã lên production).
- **Rà cắt trước khi giao** (chủ blog chốt 21/12/2026): bảng có các hàng giống hệt nhau thì thay bằng một câu; đoạn kể quá trình thử lỗi dài thì rút còn lời dặn; chi tiết phụ người đọc không dùng thì bỏ; hai mục nói lại cùng một ý thì giữ một.
- **Không viết thứ người đọc không cần biết.** Hỏi “người đọc cần gì biết điều này?” trước khi giữ một câu. Đã bị chê: “đây là link giới thiệu của mình và giá bạn trả không đổi” (khách chỉ cần biết khi có giảm giá). Link giới thiệu cứ để link, gắn `rel="sponsored"`, không kèm lời giải thích.

- **Câu phải như đang nói với đồng nghiệp, mà vẫn chính xác** (chủ blog chốt 19/12/2026): không viết câu cụt, khô như văn dịch. Ví dụ: “thì có gì đó sai” → “thì có gì đó sai sai nhỉ?”. Được dùng câu hỏi ngắn (“đúng không?”, “nhỉ?”) ở chỗ người đọc dễ thắc mắc; thuật ngữ dân IT quen thì giữ (layer, query, JSON tag). Đây là giọng được duyệt, không tính là mẫu "tự hỏi tự trả lời" của `vn-humanize`.

## Mục Kết luận (bắt buộc cho mọi bài)

Nhiều bài giải thích bảo mật và hạ tầng tiếng Việt (ví dụ bài "Replay Attack là gì" của Bizfly Cloud) đóng bằng một phần "Kết luận" để người đọc lướt hoặc đọc xong còn nhớ được gì. Bài của blog này cũng phải có, nhưng cụ thể hơn: bản gốc chỉ nói chung chung, không số liệu, không lựa chọn.

- **Heading thật:** `## Kết luận` (H2, không chỉ chữ đậm), đặt sau thân bài và các mục đánh đổi/sai lầm, trước `## Đọc thêm`.
- **Ba phần theo thứ tự:**
  1. Một đến hai câu tóm gọn bài trả lời gì: "X là ..., nguy hiểm ở ..., chặn bằng ...".
  2. Ba đến năm bullet **Cần nhớ**, mỗi bullet bắt đầu bằng **tên riêng:** rồi một câu, mỗi bullet truy được tới một H2 của bài và kèm con số then chốt nếu có. Bài có hai khái niệm trở lên (như replay và reflection) thì gom bullet theo khái niệm.
  3. Một đoạn quyết định: "Mình chọn A khi ..., còn khi ... thì mình giữ B", hoặc việc người đọc nên làm ngay sau bài.
- **Độ dài 120-200 từ.** Không đưa ý mới, nguồn mới hay ảnh mới vào Kết luận. Nhắc lại ý chính ở đây là chủ đích, không tính là lặp.
- **Không dùng:** "Hy vọng bài viết hữu ích", kêu gọi chung chung ("hãy chủ động bảo mật"), quảng cáo sản phẩm, lặp nguyên văn câu trong thân bài.
- Đoạn "Mình chọn ..." trước đây đặt riêng ở cuối bài thì gộp làm phần 3 của Kết luận, không viết hai lần.

## In đậm và trích dẫn trong câu (chủ blog chốt 21/12/2026, bài robots.txt)

Mục tiêu: người lướt chỉ đọc phần đậm vẫn nắm ý. Cách 200lab dùng: số liệu và nhãn đầu mục đậm, không tô nền, không rải đậm.

- **In đậm:** (1) câu trả lời đầu mỗi H2 khi nó là một chữ hay một cụm quyết định (“**Không.** ...”); (2) số liệu then chốt (**8.640 request mỗi ngày**); (3) thuật ngữ ở lần định nghĩa đầu; (4) nhãn đầu mục trong danh sách và các điểm song song (“**Mỗi bot AI có nhóm riêng.**”). Mỗi đoạn tối đa 1-2 cụm đậm, không đậm cả câu, không đậm chỗ đã có `code`.
- **Tên file, lệnh, header, tên bot, mã** dùng `code` (nền xám sẵn của giao diện); không thêm nền màu khác.
- **Trích dẫn nguyên văn ngắn từ nguồn** (thường tiếng Anh): *in nghiêng trong ngoặc kép*, kèm nghĩa tiếng Việt trong ngoặc đơn khi người đọc cần (*"These rules are not a form of access authorization"* (các luật này không phải cách cấp quyền truy cập)). Trích dài trên một câu thì dùng blockquote. Không dùng đậm cho trích dẫn.
- Tiêu đề H2 tự có liên kết neo (`#id`), không cần thêm.
- Hai quy tắc này không mâu thuẫn với mẫu 20 của `vn-humanize` (đậm trang trí): đậm có lý do ở trên là hợp lệ, đậm rải rác thì bỏ.

## Khối nhấn: callout và câu chốt (rất tiết chế)

Học từ 200lab (khảo sát 20 bài: chỉ 3 bài có callout, 5 bài có câu chốt, mỗi loại đúng một khối). Khối nhấn có tác dụng vì hiếm; dùng nhiều thì mất tác dụng.

- **Cú pháp:** `> [!TIP]`, `> [!NOTE]`, `> [!WARNING]` hoặc `> [!CAUTION]` ở dòng đầu, câu nội dung ở dòng `>` kế tiếp. Blockquote thường (`> ...`) là **câu chốt**. Không dùng emoji; nhãn (Mẹo, Lưu ý, Cảnh báo, Nguy hiểm) do giao diện tự thêm.
- **Callout** chỉ cho điều người đọc dễ làm sai hoặc mất (tiền, dữ liệu, bảo mật) nếu lướt qua: WARNING/CAUTION cho rủi ro, TIP cho mẹo đổi cách làm, NOTE cho điều kiện hoặc ngoại lệ. Một đến hai câu, không code block, không danh sách, không tiêu đề.
- **Câu chốt:** luận điểm của bài viết lại thành 1-2 câu, đặt cuối một phần lớn hoặc gần Kết luận, không lặp nguyên văn Kết luận.
- **Giới hạn:** tối đa 1 callout và 1 câu chốt mỗi bài; bài tin hoặc bài ngắn có thể không cần; không đặt hai khối nhấn liền nhau; không dùng thay đoạn văn thường; không in đậm cả câu để "nhấn thêm".

## Phong cách viết bài hướng dẫn của chủ blog (chốt 26/12/2026)

- **Người mới đọc phải hiểu:** thuật ngữ nào cũng kèm một câu đời thường ở lần đầu, kiểu “callback (giống webhook)”, “polling (cài cronjob hỏi lại liên tục)”. Đi từ dễ tới khó: là gì, chuẩn bị gì, gửi đi, nhận về, ghép hoàn chỉnh.
- **Heading nói thẳng việc trong mục** (“Phí đổi thẻ cào”, “Nhận kết quả bằng callback”). Không viết kiểu câu đố như “Khách nạp 100K nhận 100K, còn bạn nhận bao nhiêu?”.
- **Dịch vụ có callback/webhook thì hướng dẫn callback làm cách chính**, không dạy cronjob polling thay thế.
- **Bố cục hai phần rõ ràng:** phần lý thuyết nói xong hết rồi mới tới phần hướng dẫn code (đánh số Bước 1, 2, 3 bằng `###`). Ít H2, không chẻ mỗi ý một heading.
- **Sơ đồ các bước làm tay vẫn phải mô tả ở dưới** những việc người đọc cần làm (ví dụ tạo xong API thì liên hệ admin để kích hoạt). Thứ không bắt buộc ghi rõ “tùy chọn”.
- **Không giả định phản hồi API:** luôn đọc `status` ngay ở lần gọi đầu (có thể duyệt luôn), rồi nói rõ trường hợp thường gặp (thường là 99, đang chờ).

## Bài hướng dẫn tích hợp, luồng xử lý: sơ đồ nhiều hơn chữ (chủ blog chốt 26/12/2026)

Áp dụng cho bài tích hợp (nạp tiền, thanh toán, webhook, đăng nhập, API bên thứ ba) và bài có nhiều bước hay nhiều bên. Người đọc **nhìn hình là hiểu** đường đi, chữ chỉ bổ sung.

- **Mỗi mục có luồng, các bước, rẽ nhánh hay trạng thái thì có một sơ đồ luồng** đặt ngay đầu mục: toàn cảnh, hành trình người dùng, đăng ký lấy khóa, gọi API qua lại, xử lý kết quả, chống cộng tiền hai lần.
- **Sơ đồ thay đoạn văn, không kèm thêm:** bước đã vẽ thì không kể lại bằng chữ hay danh sách; dưới hình chỉ còn chú thích và 1-2 câu điều hình không nói được. Code và bảng số giữ nguyên.
- Vẽ theo mục sơ đồ luồng của `blog-visuals`: đánh số bước, có nhánh Có/Không, một màu nhấn cho chỗ quyết định.

## Hình ảnh

- **Lập Visual Plan ở chốt 1.** Mỗi H2 nhiều chữ, hay có thứ người đọc phải tự dựng hình (cấu trúc, so sánh, luồng, số đo, ranh giới), có một hình. Không đặt chỉ tiêu số ảnh; ảnh không dạy thêm gì thì bỏ.
- **Ảnh bìa luôn có:** khớp tiêu đề (từ khóa và một chi tiết tương phản), không chép nguyên tiêu đề (skill `blog-visuals`).
- **Caption** nói người đọc cần nhìn gì, dùng đúng thuật ngữ trong bài; "Hình n." liên tục và khớp câu dẫn.
- Chọn dạng ảnh, ảnh lấy từ web và giấy phép, cú pháp chèn: `../blog-visuals/references/anh-trong-bai.md`.

## Nguồn và độ chính xác

- Ưu tiên nguồn gốc: paper, docs chính thức, bài công bố của hãng. Blog thứ cấp chỉ để tìm đường tới nguồn gốc.
- Mỗi con số/ngày/tên version trong bài phải truy được tới nguồn đã đọc. Không tự bịa số, không "ước lượng cho đẹp".
- `## Nguồn tham khảo` ngắn, thường 3-5 dòng: chỉ liệt kê nguồn mà một con số, một khẳng định hoặc một ảnh trong bài dựa vào. Không thêm tài liệu "để tham khảo thêm", không liệt kê bài mình chỉ đọc lướt hay chỉ lấy dàn ý. Mỗi dòng "Tên nguồn: nó dùng để làm gì trong bài" (ví dụ "Firecracker, paper NSDI '20: lý do thiết kế microVM").
- Không truy cập được nguồn/không chạy được demo: không bịa số. Viết phần định tính, gắn `[CẦN NGUỒN]` hoặc `[CẦN SỐ ĐO]` ngay chỗ cần. Nhãn này phải xử lý xong trước khi báo bài sẵn sàng, không để lộ trên trang; chỗ chưa kiểm chứng thì báo chủ blog trong chat. Không nói trong bài rằng "bài chưa có demo / không có số đo" (người đọc không cần biết). Tình huống giả định chỉ ghi "giả sử" khi người đọc dễ tưởng là số thật.
- **Bài so giá, mã giảm giá (bài mua tên miền, 23/12/2026):** thử mã trong giỏ hàng, mở phần điều khoản của mã (giới hạn số lượt, chỉ năm đầu) và ghi giá gia hạn cạnh giá khuyến mãi; ghi VAT/phí cho **từng** bên trong bảng và hình, không chỉ một bên; cảnh báo không hoàn tiền, khóa chuyển trước bước trả tiền.
- **So giá hai sản phẩm phải cùng loại giá** (29/12/2026, bài chữ ký số bị chấm 5,5): một bên đang giảm, bên kia không giảm thì ghi cả giá giảm lẫn giá niêm yết; ghi rõ “mua mới” và ngày hết hạn của mức VAT nếu có. Khẳng định “luôn phải”, “chỉ có” về bảo mật thì tìm trường hợp ngược (nhớ PIN, ký tự động) trước khi viết.
- **“Mã nguồn mở”, “giới hạn tác giả nêu” phải mở ra xem** (30/12/2026, bài response framing): kho GitHub có code và file LICENSE thật thì mới ghi đã phát hành, bài báo hứa “will be released” thì ghi là hẹn; giới hạn không có trong mục Limitations thì ghi “theo mình”. Agent báo không thấy thì tìm lại trong PDF, vì chữ trong hình không có ở bản HTML.
- Meta description đặt ngay dưới title, dòng `**Meta description:** ...`.
- **Dẫn nghiên cứu thì giữ đủ điều kiện và cả hai chiều** (25/12/2026, bài báo giá bị chấm 5,5): kết quả đảo chiều theo thị trường, đối tượng hay khi có lời giải thích thì nêu cả hai, không chỉ vế đỡ cho lời khuyên. Số đếm từ khảo sát của mình thì đưa bảng liệt kê đủ mẫu và quy tắc chọn.
- Khi nguồn mâu thuẫn hoặc thiếu, ghi cả hai và nói mình chọn theo nguồn nào, vì sao.
- Bài tin có ngày công bố ở đoạn đầu; nếu nội dung có thể đổi (giá, beta), ghi "tại thời điểm viết".

## Khi review/sửa bài của người khác

Trả về theo thứ tự: (1) lỗi nghiêm trọng nhất làm người đọc bỏ đi, (2) các vi phạm quy tắc trên kèm vị trí cụ thể (H2 nào, đoạn nào), (3) đề xuất sửa kèm một đoạn viết lại làm mẫu. Nói thẳng điểm yếu, không khen xã giao. Chạy qua checklist bên dưới như một bản kiểm.

## Script kiểm bài (`scripts/check-post.ts`)

Kiểm tự động theo quy tắc của blog (không phải luật của Google): độ dài title và meta; từ khóa trong 65 ký tự đầu title, 100 từ đầu, H2, meta, slug; mở bài không phải câu báo trước và có "**X là** ..."; Kết luận (120-200 từ, có "Cần nhớ") và Nguồn tham khảo; hình liên tục, khớp câu dẫn, alt, dấu `"` lạc; H2 nhiều chữ không có hình; ảnh giấy phép; câu trên 30 từ (WARN, không tính URL, code, trích dẫn); từ cấm và emoji trong thân; từ kiểu clickbait ở title và meta (WARN); URL trần; link nội bộ; khối code quá 25 dòng. Test: `node --test .claude/skills/blog-writer/scripts/check-post.test.ts`. Script chỉ bắt lỗi hình thức; đúng sai và hay dở do bước 6 và 8 đảm nhiệm.

## Checklist tự kiểm (qua hết mới xong)

- [ ] Có một người đọc cụ thể và một loại bài chủ đạo; mức kiến thức giả định nhất quán.
- [ ] Vấn đề hoặc nghịch lý lộ ra trong 5 dòng đầu; mỗi section một khái niệm và mở bằng kết luận; khối "Đào sâu" (nếu có) có nhãn và không lấn át thân bài.
- [ ] Đã xóa qualifier và câu báo trước; không đoạn nào tồn tại "cho đủ"; mỗi khái niệm một tên.
- [ ] Tiêu đề đã chọn từ 3 phương án, đạt 3 câu tự kiểm, từ khóa trong 65 ký tự đầu.
- [ ] Mỗi giải pháp đi theo “Phong cách giải thích đã duyệt” (`references/loai-bai.md`; bài không về lập trình thì chỉ sơ đồ): sơ đồ và code cách cũ, chỗ nó hỏng, sơ đồ và code cách mới, dòng nào đổi.
- [ ] Khung Tóm tắt: tình huống hoặc hệ quả, rồi "**X là**"; đoạn mở theo Hook, Open Loop, Promise, không rào đón.
- [ ] Đọc riêng các H2 ra được mạch bài; câu đầu dưới H2 trả lời nó; cuối mục có câu cầu nối.
- [ ] Mọi con số có nguồn hoặc điều kiện đo; dùng dấu phẩy/chấm kiểu Việt.
- [ ] Fact/suy luận/quan điểm phân biệt bằng "Theo ...", "mình đoán", "Theo mình".
- [ ] Mỗi thuật ngữ lạ có giải nghĩa lần đầu; mỗi khái niệm khó có một ví dụ đời thường.
- [ ] Có mục đánh đổi và mục "khi nào không cần / sai lầm hay gặp".
- [ ] Có ít nhất một chỗ nói thẳng giới hạn của bằng chứng.
- [ ] Bài không về lập trình: không còn code, dòng lệnh, tên hàm, mã lỗi, số byte.
- [ ] Demo (nếu có) ghi môi trường, chạy được, có kết quả thật.
- [ ] Khái niệm không gắn ngôn ngữ có bộ ví dụ đa ngôn ngữ: cùng logic, thứ tự cố định, không có khối chưa chạy, có dòng nêu khác biệt giữa các ngôn ngữ.
- [ ] Có `## Câu hỏi thường gặp` với 3-5 cặp `**Câu hỏi?** trả lời`, câu đầu của mỗi đáp án trả lời thẳng (có/không/con số/tên); site tự sinh FAQPage JSON-LD từ mục này.
- [ ] Có `## Kết luận` (H2) gồm tóm gọn + 3-5 bullet Cần nhớ + lựa chọn/điều kiện, 120-200 từ, không ý mới; sau đó có Đọc thêm + Nguồn tham khảo.
- [ ] Đã đối chiếu nguồn; Pre-Review Gate đạt; reviewer ĐẠT, hoặc đã báo điểm từng vòng và lỗi còn lại.
- [ ] Bài thuộc một cụm chủ đề, có từ khóa chính riêng không trùng bài đã đăng, và có ít nhất một thứ riêng (demo, số đo, sự cố có ngày hoặc trải nghiệm thật).
- [ ] Đã tự chấm bảng 21 câu (`references/seo.md`): không còn câu hụt, riêng #18 bài có ít nhất một dấu vết trải nghiệm thật (lệnh đã chạy, lỗi đã gặp, ảnh chụp từ lần chạy của mình; bài không về lập trình thì dùng giá đã tra, tình huống đã gặp, không nhét code).
- [ ] Đã chọn một phong cách và giữ đến hết bài; chuyên mục, tag theo `references/phong-cach.md`.
- [ ] Bài có 3-6 tag đúng chủ đề (nguồn của thẻ `keywords`); sau deploy `curl` trang bài thấy đủ `robots`, `googlebot`, `publisher`, `author`, `keywords`, và `curl -I` thấy header `X-Robots-Tag`.
- [ ] Không còn từ cấm (cường điệu, lời chào sáo, emoji).
- [ ] Khối nhấn: tối đa 1 callout và 1 câu chốt, mỗi khối có lý do (rủi ro thật hoặc luận điểm chính); không có khối nào chỉ để trang trí.
- [ ] Visual Plan đã làm đủ; mỗi H2 nhiều chữ có hình; mọi ảnh qua Visual QA.
- [ ] Bìa khớp tiêu đề (từ khóa và một chi tiết tương phản), không chép nguyên tiêu đề; bài nhận ưu đãi thì title nói thẳng việc và bìa chỉ nêu mục đích chính.
- [ ] Bài dài có trộn ảnh có sẵn (có giấy phép) với ảnh tự vẽ; mỗi ảnh có sẵn đã đọc giấy phép, tải về `media/<slug>/`, ghi tác giả + giấy phép + URL dưới ảnh và trong Nguồn tham khảo. Không tải ảnh từ blog không rõ giấy phép.
