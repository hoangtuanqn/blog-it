---
name: blog-writer
description: Use when writing, rewriting, editing or reviewing a Vietnamese tech blog post (AI, backend, frontend, system design, DevOps, security, tin công nghệ) in an engineer-to-engineer explainer voice that newbies can follow and seniors do not find dull - "X là gì?" explainers, AI/tool news analysis, demo-backed technical articles, "viết blog kỹ thuật tiếng Việt", "review/sửa bài blog IT", bài chuẩn SEO có dẫn nguồn. Kích hoạt cả khi người dùng nói bằng tiếng Việt như viết bài, viết bài blog, viết bài về một chủ đề, bài mới, viết lại bài, sửa bài, review bài, làm bài chuẩn SEO.
---

# Blog Writer (kỹ thuật, tiếng Việt)

## Overview

Viết bài blog kỹ thuật tiếng Việt theo giọng blog tuanitz.com: **một kỹ sư kể lại điều mình đã đọc, đã chạy thử và rút ra, cho người đọc cùng nghề**. Học thuật ở chỗ mọi khẳng định đều có nguồn và con số; dễ hiểu ở chỗ mỗi đoạn trả lời đúng một câu hỏi, có ví dụ đời thường.

**Nguyên tắc lõi:** Trả lời trước, giải thích sau. Fact có nguồn, ý kiến gắn nhãn "mình". Không có số liệu thì nói rõ là không có.

Nguồn khảo sát: nhiều bài blog kỹ thuật tiếng Việt (consistent hashing, context engineering, loop transformer, sandbox AI agent, LLMjacking, Claude Ship...). Ví dụ trích dẫn và mẫu câu: `references/voice-and-patterns.md`. Ảnh bìa/ảnh minh họa: dùng skill `blog-visuals`.

**Quy tắc nêu nguồn giọng văn:** khi cần nhắc giọng văn đang theo (trong bài, trong chú thích, trong tài liệu), chỉ ghi "tuanitz.com". Không đưa tên blog hay thương hiệu mẫu nào khác vào bài hoặc vào skill.

**Triết lý:** một bài không phục vụ được mọi mức cùng lúc, nên đừng viết "ở mức trung bình". Viết theo **lớp**: mỗi người tự dừng ở độ sâu mình cần (xem "Mỗi section là một lớp"). Viết như viết code: một trách nhiệm cho mỗi đoạn, xóa mọi thứ thừa.

## Quy trình

**Trước bước 0, bắt buộc đọc** `references/voice-and-patterns.md` và mục “Viết cho cuốn hút”. Đã từng bỏ qua file này và bước 2b, bài đúng nhưng nhạt (bài deploy Vercel, 23/12/2026). Bỏ bước nào thì phải nói với chủ blog.

0. **Chốt người đọc** (hỏi tối đa 1 câu gộp nếu thiếu): một người cụ thể, ví dụ "sinh viên năm 2 biết JS cơ bản" hoặc "dev 2 năm chưa đụng NestJS". Viết cho "bạn của 2-3 năm trước", không viết cho chính mình hiện tại, và giữ mức kiến thức giả định nhất quán từ đầu đến cuối. Không ghi "dành cho cả newbie lẫn expert"; ghi lộ trình: "Bài đi từ cơ bản đến phần nâng cao ở cuối".
1. **Chốt loại bài** (bảng dưới) và **một câu hỏi người đọc muốn được trả lời**. Câu hỏi này thành title và H2 đầu tiên.
2. **Thu thập nguồn gốc** (docs, paper, bài công bố chính thức, changelog). Ghi lại ngày đăng, version, con số nguyên văn. Không có nguồn thì không viết khẳng định đó.
2b. **Tìm câu hỏi thật của người đọc:** WebSearch cụm từ khóa kèm `site:viblo.asia`, `site:stackoverflow.com`, `site:voz.vn` và xem mục "Mọi người cũng hỏi". Lấy 3-5 câu hỏi nguyên văn để làm H2 hoặc điểm xuất phát của mở bài; chỉ lấy câu hỏi, không chép câu trả lời. Ghi vào brief ngắn. Lấy thêm cụm người ta gõ thật bằng gợi ý của Google (không cần key, không phải API chính thức nên có thể hỏng): `python -I -X utf8 .claude/skills/blog-writer/scripts/suggest.py "<từ khóa> " "cách <từ khóa>"` (đừng dùng `curl` trên Windows: hỏng dấu tiếng Việt). Muốn biết cỡ lượt tìm và độ khó: công cụ miễn phí `ahrefs.com/keyword-generator/?country=vn&input=<từ>` (mở bằng Chrome của chủ blog; chỉ 20 từ đầu, lượt tìm theo khoảng, không cho biết từ đang tăng). Keywords Explorer là bản trả phí. Số này để chọn đề tài, không đưa vào bài.
2b-2. **Từ khóa dài (bắt buộc, chủ blog chốt 23/12/2026):** ngoài một từ khóa chính, chạy `suggest.py` và chọn 3-5 cụm dài có thật (ví dụ "cách deploy website lên vercel", "vercel có free không"), ghi vào brief. Đặt mỗi cụm một lần ở H2, câu hỏi thường gặp hoặc mở bài, viết thành câu tự nhiên, không nhồi. Chỉ chọn cụm bài trả lời được. Không có số lượt tìm thì không gọi là "hot". Khi giao bài, báo từ khóa chính, từ khóa dài và chỗ đặt.
2c. **Google Trends, bắt buộc cho mọi bài mới và bài làm mới** (chủ blog chốt 23/12/2026): mở bằng Chrome của chủ blog `https://trends.google.com/trends/explore?geo=VN&q=<từ 1>,<từ 2>&hl=vi` (không bấm đồng ý cookie). Đỡ tốn token: giao agent `haiku`, đọc bằng chữ (`get_page_text`), chỉ chụp khi chữ không đủ.
   - So 2-4 cách gọi chủ đề; lấy cách gọi được tìm nhiều hơn làm từ khóa title. Tránh từ đa nghĩa (`render`).
   - Tìm riêng từ khóa chính, cuộn tới “Cụm từ tìm kiếm có liên quan” (mục Gia tăng): cụm nào đúng ý bài thì thành H2 hoặc câu hỏi thường gặp, cụm lạc đề thì bỏ.
   - Cụm dài quá ít người tìm sẽ ra đồ thị răng cưa về 0: không kết luận từ đó, dùng từ ngắn hơn.
   - Số là tương đối (0-100), không phải lượt tìm; không đưa vào bài. Báo cho chủ blog đã so từ nào, kết quả ra sao.
3. **Nếu bài thuộc loại demo**: chạy thật, ghi lại môi trường (ngôn ngữ + version, OS/arch), input, output. Số trong bài là số chạy ra, không làm tròn đẹp.
4. **Dựng khung H2** theo mẫu loại bài, mỗi H2 là một câu hỏi con có thể đứng độc lập.
5. **Viết** theo "Giọng văn" và "Cấu trúc đoạn" bên dưới.
5b. **Gọt văn bằng skill `vn-humanize`** (bắt buộc, cho cả bài mới lẫn bài sửa; **luôn tự chạy ngay sau khi viết xong, không hỏi và không đợi chủ blog nhắc**, chủ blog chốt 21/12/2026; giao bài kèm báo đã chạy): đọc `.claude/skills/vn-humanize/SKILL.md` rồi làm theo chế độ Sửa trên bản nháp: chạy `python -I -X utf8 .claude/skills/vn-humanize/scripts/quet-dau-vet.py <bản-nháp.md>` (trên Windows phải có `-X utf8`, `PYTHONIOENCODING` bị `-I` bỏ qua nên in tiếng Việt báo lỗi mã hóa), đọc bảng mẫu `references/cac-mau-dau-vet-ai.md`, sửa, chạy `references/bang-tu-kiem.md`, rồi `python -I -X utf8 .claude/skills/vn-humanize/scripts/kiem-tra-so-lieu.py <bản-trước> <bản-sau>` để chắc không thêm bớt số hay tên. Lưu bản trước vào `_workspace/<slug>-draft-vN.md` để so sánh. Quy tắc của blog thắng khi mâu thuẫn với skill: giữ `## Kết luận`, định nghĩa "**X là** ...", hình, bảng và dấu `"` trong chú thích ảnh. Báo `quet-dau-vet.py` bắt nhầm các chỗ đó thì bỏ qua, nhưng phải đọc từng chỗ bị báo. Không được bịa chi tiết, kế hoạch hay trải nghiệm cá nhân để câu nghe "người" hơn (đã từng bịa câu “mình sẽ chạy SSL Checker ngay tuần này”).
6. **Đối chiếu nguồn:** mở lại từng nguồn đã dẫn (WebFetch hoặc agent `web-fetch`, model `haiku`) và xác nhận mỗi con số, ngày, tên version có trong trang đó; không tìm lại được thì sửa theo nguồn hoặc bỏ. Số từ demo thì chạy lại khối code trích trong bài.
7. **Chạy script kiểm:** `node .claude/skills/blog-writer/scripts/check-post.ts <bản-nháp.md> --keyword "<từ khóa chính>" --slug <slug> --links` (`--links` gọi thử mọi link ngoài: 404 là FAIL) (xem mục "Script kiểm bài"). Sửa mọi FAIL, xem từng WARN, chạy lại đến khi 0 FAIL.
8. **Tự kiểm** bằng checklist cuối file, rồi **vòng review bằng AI khác** (bắt buộc với bài mới và bài viết lại, **tự chạy ngay sau khi viết xong, không hỏi và không đợi chủ blog cho phép**; chủ blog chốt 21/12/2026, bài JSONL; báo điểm cùng lúc giao bài, không giao bài kèm câu “chưa chấm”): một subagent model `sonnet` (loại general-purpose, có công cụ web) chỉ đọc, dùng đúng prompt trong `references/reviewer-prompt.md` (chủ blog chốt 21/12/2026: hai lượt, kiểm dữ kiện với nguồn gốc rồi đóng vai người đọc, chấm 6 tiêu chí, tối đa 10 lỗi; không dùng prompt chấm cũ). Không đưa cho nó kết luận của mình. Sửa, gửi lại chính agent đó (`SendMessage`), lặp đến khi **điểm trên 9/10** (chủ blog chốt 19/12/2026; 8,5 là chưa đạt). Đưa ngưỡng này cho người chấm nhưng không xin điểm; sau 4 vòng vẫn chưa trên 9 thì báo điểm thật và lỗi còn lại. Báo điểm từng vòng.

## Giao bài là giao sản phẩm cuối (chủ blog chốt 21/12/2026)

“Viết bài” nghĩa là làm hết, chủ blog chỉ đọc bản cuối: viết, kiểm nguồn, chạy demo, `vn-humanize`, chấm điểm bằng subagent đến khi trên 9/10, ảnh trong bài, thumbnail và bìa, đẩy vào DB local, mở trang thật xem. Không dừng giữa chừng để hỏi “làm tiếp không”, không giao nháp kèm danh sách việc còn lại. Chỉ dừng hỏi ở việc không hoàn tác được hoặc ra ngoài (deploy lên VPS khi chủ chưa nói đăng/OK, đổi schema, force push) và khi đầu vào thiếu ý chính hoặc nguồn.

## Trước khi viết: chốt đầu vào, không chắc thì hỏi (chủ blog chốt 19/12/2026)

Rút ra từ bài Clean Architecture phải viết lại nhiều lần.

**Chốt được bốn thứ này rồi mới viết:**
1. **Một ý chính**, nói được trong một câu (“đọc xong người đọc hiểu/làm được …”).
2. **Người đọc** đã biết gì, chưa biết gì.
3. **Độ sâu:** giới thiệu nhanh hay giải thích kỹ kèm ví dụ.
4. **Nguồn:** chủ blog đọc ở đâu, của ai, link nào.

**Phải hỏi lại trước khi viết** khi: đầu vào lan man hoặc có nhiều ý ngang nhau; không xác định được ý chính; chủ blog nhắc một nguồn hay bài mẫu mà trong phiên không có; thiếu tác giả hoặc link nguồn. Gộp thành một lần hỏi, kèm 2-3 phương án ý chính mình đề xuất để chủ chọn. Đầu vào đã rõ thì làm luôn, chỉ nói ý chính đã chọn ở báo cáo.

**Câu lệnh ngắn hai nghĩa** (“đăng lại đi” là đăng lại ảnh hay đăng bài): làm theo nghĩa hoàn tác được và nói rõ đã hiểu thế nào. Chỉ deploy khi chủ nói rõ.

## Bài giải thích khái niệm, kiến trúc: sai lầm đã mắc và cách làm đúng

| Sai lầm | Cách làm đúng |
|---|---|
| Vào code khi chưa định nghĩa khái niệm | Định nghĩa + hình quen thuộc của khái niệm → không dùng thì sao (ví dụ trước khi áp dụng) → triết lý (vì sao) → từng phần → đổi yêu cầu thì sửa ở đâu → test → cái giá |
| Triết lý nói quá ít, người đọc không hiểu | Một mục riêng: câu cốt lõi, một ví dụ đời thường, bảng tính chất gắn với ví dụ của bài |
| “Cô đọng” hiểu thành ngắn, thiếu ví dụ | Dài và chi tiết ngang bài 200lab (bài kiến trúc khoảng 1.700-2.000 từ); mỗi phần có định nghĩa, code, điều không được đặt vào; chỉ cắt đoạn lạc ý |
| Dùng tên package, interface, struct trước khi giới thiệu | Đặt bản đồ “phần của khái niệm → thư mục → được import gì” trước code; khai báo trước khi dùng |
| Nói về test hay CLI mà không có code đủ nghĩa | Code người đọc làm theo được; ví dụ phải có ý nghĩa thật (CLI lưu vào bộ nhớ là vô nghĩa) |
| Tin code trong bài nguồn | Chạy thật, thử trường hợp biên (chuỗi rỗng, ký tự có dấu, giới hạn độ dài của thư viện, request đồng thời) |
| Title hứa quá demo (“đổi database” khi mới đổi sang `map`) | Title chỉ hứa điều bài chứng minh được |
| Khái niệm khó mà mục giải thích các phần chỉ có chữ và code | Thêm hình đi một ví dụ cụ thể qua từng phần (một request qua bốn vòng), dùng cùng màu với sơ đồ kinh điển; không đợi chủ blog nhắc |
| Tự vẽ sơ đồ kinh điển đã có trên mạng | Tìm ảnh có sẵn trước; chỉ tự vẽ khi không có ảnh dùng được |

## Loại bài và khung H2

| Loại | Dấu hiệu | Khung H2 (theo thứ tự) |
|---|---|---|
| **Giải thích khái niệm** ("X là gì?") | Kỹ thuật cần hiểu từ gốc | Vấn đề khi không có X → X là gì (định nghĩa + nguồn gốc) → cơ chế → demo/số liệu → đánh đổi → khi nào không cần X và sai lầm hay gặp |
| **Tin + phân tích** | Hãng vừa ra tính năng, model, chính sách | X là gì và công bố ngày nào → thành phần/tính năng → giá, điều kiện, giới hạn → rủi ro hoặc điểm lạ → có nên dùng lúc này |
| **Deep dive + demo** | So sánh, kiến trúc, bảo mật | Câu hỏi gốc → nền tảng → bằng chứng/đo đạc → giới hạn → lựa chọn của mình → checklist hành động |

**Không trộn loại bài (Diátaxis).** Mỗi bài có MỘT loại chủ đạo: *explanation* (hiểu vì sao: logic, bối cảnh, đánh đổi), *tutorial* (học bằng làm: chỉ có bước hành động, không giảng lý thuyết giữa chừng), *how-to* (giải một việc cụ thể: các bước ngắn, giả định đã có nền), *reference* (tra cứu: đầy đủ, khô, theo cấu trúc đối tượng). Bài explanation mà cần hướng dẫn cài đặt dài thì link sang bài khác, đừng nhét vào.

Mọi loại bài đều kết bằng: `## Kết luận` (tóm lại + bullet Cần nhớ + lựa chọn của mình và điều kiện áp dụng, xem mục "Mục Kết luận") → `## Đọc thêm` (link nội bộ, mỗi link một dòng nói vì sao nên đọc) → `## Nguồn tham khảo`.

## Giọng văn

- **Ngôi xưng:** "mình" (tác giả), "bạn" hoặc "nhiều bạn" (người đọc), "chúng ta" khi cùng làm demo. Không dùng "tôi", "quý độc giả", "chúng tôi".
- **Từ đệm mềm:** "nha", "nhé", "cùng ... xem" xuất hiện **tối đa 1-2 lần mỗi bài**, ở cuối đoạn mở bài hoặc trước khối code. Ví dụ: "Chúng ta thử xem đoạn code dưới đây nha:". Quá nhiều sẽ mất độ tin cậy.
- **Phân biệt fact và ý kiến bằng từ khóa cố định:**
  - Fact: "Theo bài báo ... của ...", "Theo tài liệu chính thức", "Anthropic viết rằng ...".
  - Suy luận: "Theo mình suy luận là ...", "mình đoán", "mình suy ra" kèm lý do. Gắn nhãn ngay trong câu chứ không báo trước kiểu “Phần này là mình suy ra, X không viết vậy” ("bài gốc không ghi năm, nhưng đăng tháng 10/2026 nên mình suy ra là 2026").
  - Quan điểm: "Theo mình", "Mình chọn ... khi ...".
- **Thuật ngữ:** giữ nguyên tiếng Anh cho thuật ngữ kỹ thuật (hash ring, virtual node, context window, harness, KV cache). Lần đầu xuất hiện gắn giải nghĩa: "attention budget, tức ngân sách chú ý hữu hạn của model". Dùng mẫu "tức", "gọi là", "hay còn gọi".
- **Ví dụ đời thường** cho khái niệm trừu tượng, mở bằng "Bạn có thể hình dung ... giống như ...". Một ví dụ cho mỗi khái niệm khó, không chồng nhiều ví dụ.
- **Số liệu:** dấu phẩy thập phân, dấu chấm hàng nghìn (79,7%; 100.000 key; 0,0336 USD). Ngày dạng 23/11/2026. Luôn kèm đơn vị và điều kiện đo.
- **Nói thẳng giới hạn:** "Đây là số nội bộ của đội Claude Code, không phải kết quả đo trên khách hàng bên ngoài." Một bài tốt có ít nhất một chỗ nói "cái này chưa chứng minh được / nguồn không nói".
- **Một khái niệm một tên:** đã gọi là "request" thì đến hết bài không lúc "call", lúc "hit". Đơn giản hóa nhưng phải đúng; chỉ gần đúng thì nói rõ là gần đúng.
- **Viết như xóa code:** bản cuối thường ngắn hơn nháp đầu 20-30%. Mỗi đoạn tự hỏi "đoạn này giúp người đọc hiểu hoặc làm được gì?"; không trả lời được thì xóa. Cắt qualifier ("khá là", "có thể nói là", "thực ra thì", "về cơ bản thì") và câu báo trước ("ở phần tiếp theo chúng ta sẽ tìm hiểu..."): vào việc luôn. Câu quá khoảng 30 từ thì tách. Ưu tiên chủ động, động từ cụ thể. Hài hước chỉ khi phần giải thích đã rõ.
- **Nói thẳng cái gì là sai:** cách làm sai thì gọi đúng tên là sai (có thể kể lỗi mình từng gặp hoặc niềm tin sai phổ biến), và nêu khi nào không nên dùng. Khẳng định phải có bằng chứng người đọc tự kiểm chứng được (code chạy được, số đo, link tài liệu chính thức); không chắc thì viết "mình chưa kiểm chứng điều này".
- **Không nhắc tên ngôn ngữ khi khái niệm không gắn với ngôn ngữ nào:** title, meta description, mở bài và kết không liệt kê "JS, TS, Python, PHP..." (UUID, hashing, cache, phân trang... là lý thuyết, ngôn ngữ nào cũng làm được). Tên ngôn ngữ chỉ xuất hiện ở khối code và dòng ghi phiên bản runtime; chỉ đưa vào title/meta khi bài thật sự về một ngôn ngữ hay framework cụ thể.
- **Không dùng:** lời chào sáo ("Trong thế giới công nghệ ngày nay..."), cường điệu ("cách mạng", "đột phá", "siêu"), emoji, câu cảm thán, kết bài kêu gọi chung chung ("Hy vọng bài viết hữu ích").

- **Dùng từ dân IT quen:** viết “nghiệp vụ” (business logic), không viết “luật”, “luật nghiệp vụ”; quy tắc kỹ thuật thì gọi là “quy tắc” (chủ blog chốt 19/12/2026).

- **Gọi sự việc bằng từ người đọc và khách hàng vẫn nói** (chủ blog chốt 21/12/2026, bài Pay2S): “xác nhận đơn”, không “mở đơn”, “kích hoạt đơn”; “khách chuyển khoản xong”, không “tiền vào”, “đơn được cấp”. Từ mình tự đặt khi làm code (`activateOrder`, “mở”) không được lọt vào sapo, title, hình và thông báo; đặt tên hàm cũng theo từ quen (`confirmOrder`). Viết xong, đọc riêng sapo và hỏi: khách của shop có nói vậy không?

- **Câu nghe thoáng, dùng từ ghép đầy đủ** (chủ blog chốt 21/12/2026): “nhận thông báo chuyển khoản”, không “nhận tin báo”; không cụt hay nén chữ (“tin báo tiền vào”). Gọi sự việc bằng đúng tên nó: thông báo chuyển khoản, xác nhận đơn.
- **Mã và ký hiệu phải kèm nghĩa bằng lời** (chủ blog chốt 21/12/2026, bài robots.txt): người đọc không biết `200`, `429`, `403` là gì. Lần đầu nhắc một mã trạng thái, tên header hay viết tắt thì nói nghĩa ngay (“mã lỗi 429, nghĩa là gửi quá nhiều request”). Trong bảng, log và hình, ghi kết quả bằng lời (“được đọc”, “bị từ chối”) và để mã trong ngoặc; không viết “1 × 200, 4 × 429” hay “1 được 200” trần trụi. Chữ trên hình còn phải tự đọc hiểu được khi không có bài bên cạnh.
- **Mở bài nói người đọc nhận được gì, không kể mình đã làm gì** (chủ blog chốt 21/12/2026): “chạy thử trên năm cách viết, kể cả Next.js 16” vô nghĩa với người đọc; viết “code có sẵn cho Node, Python, PHP, Nginx và Next.js, bạn chọn đoạn hợp với server của mình”. Phiên bản, số lần thử để ở chỗ có kết quả.
- **Ưu tiên ví dụ từ chính blog, ít dựa vào site khác** (chủ blog chốt 21/12/2026): trang ngoài chỉ là chuyện tình cờ gặp thì nhắc một lần, không đặt tên trang vào heading, không dựng cả mục quanh nó. Bài cấu hình/kỹ thuật nên có ví dụ từ chính tuanitz.com (viết dạng “mình chọn”, chỉ nói “đã chạy” khi đã lên production).
- **Rà cắt trước khi giao** (chủ blog chốt 21/12/2026): bảng có các hàng giống hệt nhau thì thay bằng một câu; đoạn kể quá trình thử lỗi dài thì rút còn lời dặn; chi tiết phụ người đọc không dùng thì bỏ; hai mục nói lại cùng một ý thì giữ một.
- **Không viết thứ người đọc không cần biết.** Hỏi “người đọc cần gì biết điều này?” trước khi giữ một câu. Đã bị chê: “đây là link giới thiệu của mình và giá bạn trả không đổi” (khách chỉ cần biết khi có giảm giá). Link giới thiệu cứ để link, gắn `rel="sponsored"`, không kèm lời giải thích.

- **Câu phải như đang nói với đồng nghiệp, mà vẫn chính xác** (chủ blog chốt 19/12/2026): không viết câu cụt, khô như văn dịch. Ví dụ: “thì có gì đó sai” → “thì có gì đó sai sai nhỉ?”. Được dùng câu hỏi ngắn (“đúng không?”, “nhỉ?”) ở chỗ người đọc dễ thắc mắc; thuật ngữ dân IT quen thì giữ (layer, query, JSON tag).

## Chế độ "cô đọng cho người mới"

Dùng khi người viết yêu cầu bài ngắn, đi vào trọng tâm cho người mới (hoặc khái niệm nền tảng như ID, hash, cache):

- **Một bài trả lời ba câu hỏi:** nó là gì, nhận biết/phân biệt thế nào, dùng ra sao trong một tình huống thực tế. Phần khác đưa vào "Đọc thêm" hoặc bỏ.
- **Hình trước chữ cho phần nhận biết:** 2-3 ví dụ thật cho mỗi loại (UUID, token, header...) trong một hình, chữ số/dấu hiệu quyết định được tô màu. Lấy mẫu từ code đã chạy, không bịa.
- **Một ví dụ thực tế xuyên suốt** (bảng đơn hàng, giỏ hàng...) với lời khuyên rõ ràng: nên dùng gì, tránh gì, vì sao. Số đo phải do mình chạy; nếu lời khuyên phụ thuộc điều kiện (ví dụ chỉ chậm khi dữ liệu rải theo thời gian) thì nêu điều kiện đó.
- **Code:** chỉ viết lại thuật toán cho phần đáng học nhất (1-2 thứ), ghép tab đa ngôn ngữ; phần còn lại nói bằng 1-2 câu và chỉ hàm có sẵn.
- **Đoạn 2-3 câu, câu dưới 25 từ**, mỗi H2 một ý, bảng tóm tắt thay cho đoạn dài.
- Heading chỉ dùng `##`; tiêu đề nhỏ trong mục dùng chữ **đậm** ở đầu dòng.

## Viết cho cuốn hút (chủ blog góp ý 23/12/2026: đúng mà nhạt)

Áp dụng trước khi viết, rồi soát lại trước khi chấm.

1. **Chốt ý định tìm kiếm:** hiểu (giải thích), làm (hướng dẫn từng bước), chọn (so sánh), sửa lỗi (triệu chứng → cách sửa). Dạng bài theo ý định đó.
2. **Câu đầu là một cảnh người đọc đã gặp**, có vật cụ thể (link `localhost` gửi bạn bè không mở được), hoặc một số đo thật của mình. Không mở bằng "Bạn có một dự án và muốn...".
3. **Cho xem thành quả trước:** bài hướng dẫn đặt ảnh kết quả cuối ngay mở bài, rồi mới tới bước 1.
4. **Có mục "hỏng thì làm sao":** lấy lỗi thật từ bước 2b (diễn đàn, tài liệu xử lý lỗi), dạng bảng triệu chứng → việc cần kiểm. Đây là phần người đọc quay lại.
5. **Mỗi bước kết bằng dấu hiệu đã đúng** (bạn sẽ thấy gì) ở những bước dễ lạc.
6. **Nhịp:** đoạn ngắn, xen câu ngắn; không để 3 mục liền nhau cùng khuôn "câu đậm, ảnh, giải thích".
7. **Kết bằng việc làm tiếp** cụ thể, không chỉ tóm tắt.
8. **Viết như dắt người đọc đi, không như bảng tra cứu** (chủ blog chê 23/12/2026, bài mua tên miền): mở bằng nghịch lý có số (cùng một thứ, hai giá), mỗi mục mở ra một câu hỏi khiến người ta đọc tiếp, mỗi ý nói một lần (bảng, FAQ, Kết luận không kể lại nhau), bỏ đoạn rào đón. Đủ ý nhưng ngắn.

Không câu kéo: không hứa điều bài không chứng minh, không bịa số hay chuyện.

## Cấu trúc đoạn

- **Title:** hai vế: thuật ngữ chính (đứng đầu) + quyền lợi người đọc nhận được, viết như câu người ta gõ ("Cách ... của bạn có được ...", "... khác nhau thế nào"). Ví dụ: "Agent Readiness là gì? Cách kiểm tra website của bạn có được AI agent đọc", "Consistent hashing là gì? Thêm server mà không phải xáo lại toàn bộ cache". Không ghi tên miền hoặc tên công cụ ít người biết vào title (để ở meta, lede, thân bài). Nên 55-75 ký tự, tối đa 80; thuật ngữ và ý chính phải nằm trong 60 ký tự đầu vì Google cắt ở đó.
- **Mở bài (3 đoạn ngắn):**
  1. Tình huống cụ thể hoặc sự kiện có ngày/version/con số (không mở bằng định nghĩa chung).
  2. Câu định nghĩa một dòng: "**X là** ...". Đây là đoạn mà công cụ tìm kiếm và AI sẽ trích.
  3. Phạm vi bài: "Trong bài này, mình ..." nói rõ sẽ giải thích gì, chạy demo gì, kết luận ngược/xuôi với suy nghĩ phổ biến ra sao. Với bài tin, thay bằng câu hỏi gợi tò mò rồi "Mình cùng bạn đi qua ... nhé".
- **Mỗi H2 = một câu hỏi con**, chứa từ khóa: "Virtual node giúp chia tải đều hơn trên ring", "Vì sao billing alert luôn đến trễ hơn kẻ trộm". **Câu đầu tiên dưới H2 trả lời thẳng H2** rồi mới giải thích.
- **Đoạn văn:** 2-4 câu, một ý. Câu thường 20-35 từ, đủ chủ ngữ vị ngữ. Không bullet thay cho lập luận; bullet chỉ cho danh sách đồng cấp (mốc nghiên cứu, bước checklist), mỗi bullet bắt đầu bằng **tên riêng + dấu hai chấm**.
- **Mỗi section là một lớp** (một khái niệm mỗi section): (1) kết luận một câu ở đoạn đầu; (2) cơ chế kèm ví dụ code thật; (3) vì sao và đánh đổi; (4) tùy chọn, khối **"Đào sâu"** có nhãn rõ cho edge case, internals, hiệu năng, để newbie bỏ qua được và senior nhảy thẳng vào. Khối "Đào sâu" dài hơn thân bài thì tách thành bài riêng. Mỗi section khoảng 150-300 từ.
- **Hook:** nếu có lỗi hoặc triệu chứng ai cũng từng gặp (`CORS error`, `N+1 query`, deploy xong mà env trống) thì mở bằng nó, và đưa đáp án một dòng trong 3-5 dòng đầu để người đã biết đọc đến đây là đủ. Sau mở bài có thể thêm 1-2 dòng lộ trình bài sẽ đi đến đâu.
- **Ví dụ code từ thứ dev thực sự viết** (controller, service, hook), không dùng ví dụ giả kiểu Animal/Dog. Mỗi block chứng minh một luận điểm, không chỉ show cú pháp. Ẩn dụ chỉ ngắn, phục vụ một ý; cấm ẩn dụ kéo dài nhiều đoạn.
- **Bảng** cho so sánh từ 2 đối tượng x 3 tiêu chí trở lên, dẫn bằng câu "Gom lại thành bảng cho dễ nhìn:".
- **Ảnh/sơ đồ:** chú thích ngay dưới nói người đọc nên nhìn vào đâu. Chỉ thêm "Nguồn ảnh: tên bài, tên tổ chức." khi ảnh lấy từ bên ngoài (trích, chụp lại, vẽ lại từ hình của người khác); ảnh có sẵn tải từ web phải theo mục "Ảnh lấy từ web" (giấy phép + tác giả + URL). Ảnh/sơ đồ/biểu đồ mình tự tạo, kể cả từ số đo của chính mình, thì không ghi nguồn.
- **Code:** chỉ dùng khi chạy được thật (khái niệm không gắn ngôn ngữ thì làm theo mục "Ví dụ code đa ngôn ngữ"), trọn vẹn, comment bằng tiếng Anh nói *vì sao*. Sau code luôn có đoạn "Kết quả chạy": bảng hoặc số, rồi diễn giải 1-2 câu.
- **Đánh đổi:** mục riêng nói cái giá (latency, chi phí, độ phức tạp). Không bài nào chỉ có ưu điểm.
- **Kết:** mục `## Kết luận` theo mục "Mục Kết luận" bên dưới; phần cuối là đoạn quyết định dạng "Mình chọn A khi ..., còn khi ... thì mình giữ B", lặp lại con số then chốt từ demo hoặc nguồn.
- **Meta description:** xem mục “Câu dưới tiêu đề”.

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

**Vì sao viết vậy** (bằng chứng, nghiên cứu ngày 20/12/2026):

| Người đọc | Bằng chứng và giới hạn của nó |
|---|---|
| Lướt, ít đọc kỹ, nên ý chính lên đầu | [NN/g](https://www.nngroup.com/articles/how-users-read-on-the-web/): 79% người thử nghiệm lướt (1997); [kim tự tháp ngược](https://www.nngroup.com/articles/inverted-pyramid/) |
| Tò mò khi còn thiếu một mảnh, nhưng cần đủ cụ thể | [8.977 thử nghiệm tiêu đề](https://pmc.ncbi.nlm.nih.gov/articles/PMC11704130/): mơ hồ quá thì thêm cụ thể làm tăng bấm, cụ thể quá thì làm giảm |
| Chú ý chuyện xấu | [Dữ liệu Upworthy](https://pmc.ncbi.nlm.nih.gov/articles/PMC10202797/): mỗi từ tiêu cực tăng khoảng 2,3% tỷ lệ bấm (tương đối) |
| Nhận ra “chuyện của mình” khi thấy đúng hệ thống đang làm | Suy luận của mình và góp ý của chủ blog, chưa có nguồn |

Hai nghiên cứu lượt bấm đo tiêu đề tiếng Anh trên một trang Mỹ, không đo sapo tiếng Việt: coi là gợi ý. Độ dài 120-160 là lựa chọn của blog: [GOV.UK](https://guidance.publishing.service.gov.uk/writing-to-gov-uk-standards/writing-guidelines/summaries/) giới hạn tóm tắt 160 ký tự, còn [Google](https://developers.google.com/search/docs/appearance/snippet) nói không có giới hạn, chỉ cắt khi hiển thị.

**Tự thử:** đọc riêng sapo, trả lời được (a) nó là gì, (b) hỏng ở hệ thống nào và hỏng ra sao, hoặc được lợi gì, (c) muốn biết thêm điều gì. Đặt cạnh sapo các bài khác để soát lặp khuôn. Chủ blog chưa chắc ưng thì đưa 3 phương án: nêu triệu chứng, nói thẳng với người đọc, đặt câu hỏi.

Khuôn này (chốt 20/12/2026) **chỉ áp dụng cho bài viết mới**; chủ blog không cần sửa sapo các bài đã đăng.

**Title, ảnh bìa, sapo đánh vào tâm lý, chưa lộ “mặt trái”** (chủ blog chốt 23/12/2026, bài mua tên miền: ghi “từ năm hai gia hạn 278.379đ” ngay trên bìa và sapo làm người đọc nguội trước khi vào bài):

- Title và bìa đánh vào nỗi tiếc tiền, sợ hớ hoặc tò mò (“đừng vội trả 300K”), không chỉ tả giá; phép ví von nhẹ (“2 ly trà sữa”) là chưa đủ.
- Hạn chế, giá gia hạn, điều kiện để trong thân bài, gợi mở bằng một câu (“trước khi trả tiền, xem mục 4”) để giữ chân. Sapo nêu lợi ích thay cho hậu quả.
- Không được gây hiểu lầm: giá khuyến mãi luôn kèm “năm đầu”, và hạn chế phải xuất hiện **trước bước trả tiền**.

## Đoạn tóm tắt đầu bài và đánh số mục (chủ blog chốt 19/12/2026)

Đầu `content_md` là khối `> [!SUMMARY]` (khung có nhãn “Tóm tắt”, chữ thường, câu ngắn) chứa MỘT đoạn văn thường như sapo báo, mở bằng “**X là** …” và gói luôn ý chính (cần dấu hiệu khung nền để người đọc nhận ra); không gạch đầu dòng bên trong (chủ blog chê phức tạp). Các H2 đánh số 1..n, trừ Câu hỏi thường gặp, Kết luận, Đọc thêm, Nguồn tham khảo.

Mẫu chủ blog đã chốt (bài `dmca-la-gi`): không giới hạn độ dài, bài cần bao nhiêu ý thì viết bấy nhiêu (chủ blog chốt 19/12/2026), mỗi câu vẫn ngắn; chỉ in đậm cụm “X là”; không gạch đầu dòng; khung này không tính vào giới hạn callout và câu chốt. Đoạn ngay sau khung vẫn phải chứa từ khóa chính (script kiểm bỏ qua chữ trong khung). Đổi kiểu trình bày cho nhiều bài: làm một bài cho chủ chốt trước.

## Mục Kết luận (bắt buộc cho mọi bài)

Nhiều bài giải thích bảo mật và hạ tầng tiếng Việt (ví dụ bài "Replay Attack là gì" của Bizfly Cloud) đóng bằng một phần "Kết luận" để người đọc lướt hoặc đọc xong còn nhớ được gì. Bài của blog này cũng phải có, nhưng cụ thể hơn: bản gốc chỉ nói chung chung, không số liệu, không lựa chọn.

- **Heading thật:** `## Kết luận` (H2, không chỉ chữ đậm), đặt sau thân bài và các mục đánh đổi/sai lầm, trước `## Đọc thêm`.
- **Ba phần theo thứ tự:**
  1. Một đến hai câu tóm gọn bài trả lời gì: "X là ..., nguy hiểm ở ..., chặn bằng ...".
  2. Ba đến năm bullet **Cần nhớ**, mỗi bullet bắt đầu bằng **tên riêng:** rồi một câu, mỗi bullet truy được tới một H2 của bài và kèm con số then chốt nếu có. Bài có hai khái niệm trở lên (như replay và reflection) thì gom bullet theo khái niệm.
  3. Một đoạn quyết định: "Mình chọn A khi ..., còn khi ... thì mình giữ B", hoặc việc người đọc nên làm ngay sau bài.
- **Độ dài 120-200 từ.** Không đưa ý mới, nguồn mới hay ảnh mới vào Kết luận.
- **Không dùng:** "Hy vọng bài viết hữu ích", kêu gọi chung chung ("hãy chủ động bảo mật"), quảng cáo sản phẩm, lặp nguyên văn câu trong thân bài.
- Đoạn "Mình chọn ..." trước đây đặt riêng ở cuối bài thì gộp làm phần 3 của Kết luận, không viết hai lần.

## Ví dụ code đa ngôn ngữ

**Hai khối code đặt liền nhau bị trang gộp thành tab**, khối sau bị giấu. Lệnh và kết quả chạy phải cách nhau bằng một dòng chữ (“Kết quả:”).

**Chỉ đưa code khi người đọc sẽ chép hoặc làm theo nó** (chủ blog chốt 19/12/2026). Code chỉ để tính hoặc chứng minh một con số (công thức tương phản, script đo) thì thay bằng công cụ dán giá trị vào là ra, kèm hình kết quả; quy tắc đa ngôn ngữ dưới đây không áp dụng cho loại đó.

Khái niệm không gắn với một ngôn ngữ (UUID, hashing, phân trang, idempotency, rate limit, JWT...) thì cho người đọc thấy cùng một ý bằng nhiều ngôn ngữ, để ai cũng tìm được đoạn mình dùng. Bài về một công cụ hoặc framework riêng của một ngôn ngữ thì chỉ dùng ngôn ngữ đó.

**Bộ mặc định:** JavaScript, TypeScript, Python, PHP. Thêm Go, Java, C#, Rust hoặc SQL khi chủ đề hay đối tượng đọc cần (ví dụ bài về database thêm SQL, bài về hệ thống phân tán thêm Go). Tối đa 5 ngôn ngữ mỗi ví dụ; thêm nữa thì người đọc phải cuộn qua nhiều hơn là hiểu thêm.

**Quy tắc cho mỗi bộ ví dụ:**
1. **Cùng một logic, cùng thứ tự bước, cùng tên biến chính, cùng kết quả.** Chỉ khác cú pháp và thư viện. Viết theo thói quen của từng ngôn ngữ (camelCase, snake_case, kiểu dữ liệu của TS), không dịch máy từng dòng.
2. **Ưu tiên thư viện chuẩn.** Cần gói ngoài thì ghi tên gói và lệnh cài ngay trên khối code (comment), vì đó là khác biệt người đọc hay vấp nhất.
3. **Mỗi khối ≤ 25 dòng, một ngôn ngữ một khối,** gắn tên ngôn ngữ ở fence (```js, ```ts, ```php, ```python) và đặt theo thứ tự cố định: JavaScript, TypeScript, Python, PHP, rồi các ngôn ngữ thêm.
4. **Ngôn ngữ dùng cho demo đo số đặt đầu tiên.** Số đo chỉ gắn với ngôn ngữ đó; nói rõ "các đoạn còn lại cho cùng logic, mình không đo".
5. **Kết quả chạy ghi một lần** dưới cả bộ nếu các ngôn ngữ ra cùng kết quả; khác nhau thì ghi riêng dưới khối tương ứng.
6. **Chạy thật từng khối nếu máy có runtime.** Khối chưa chạy phải ghi "chưa chạy thử" ngay dưới khối; không ghi kết quả cho khối chưa chạy.
7. **Nêu khác biệt đáng kể giữa các ngôn ngữ trong một dòng** dưới bộ ví dụ (thiếu hàm có sẵn, cần gói ngoài, khác kiểu số, khác độ chính xác).
8. **Ghi phiên bản runtime** đã dùng (Node, Python, PHP...) một dòng trước bộ ví dụ.

**Ví dụ (sinh UUID v4, mỗi ngôn ngữ một cách làm đúng thói quen):**

```js
// Node 14.17+ and modern browsers, no install
const id = crypto.randomUUID();
```

```ts
// Node, standard library
import { randomUUID } from "node:crypto";
const id: string = randomUUID();
```

```python
# standard library
import uuid
id = str(uuid.uuid4())
```

```php
// no built-in generator: composer require ramsey/uuid
use Ramsey\Uuid\Uuid;
$id = Uuid::uuid4()->toString();
```

Dòng khác biệt kèm theo: "PHP không có hàm sinh UUID trong thư viện chuẩn nên cần gói `ramsey/uuid`; ba ngôn ngữ còn lại có sẵn."

## In đậm và trích dẫn trong câu (chủ blog chốt 21/12/2026, bài robots.txt)

Mục tiêu: người lướt chỉ đọc phần đậm vẫn nắm ý. Cách 200lab dùng: số liệu và nhãn đầu mục đậm, không tô nền, không rải đậm.

- **In đậm:** (1) câu trả lời đầu mỗi H2 khi nó là một chữ hay một cụm quyết định (“**Không.** ...”); (2) số liệu then chốt (**8.640 request mỗi ngày**); (3) thuật ngữ ở lần định nghĩa đầu; (4) nhãn đầu mục trong danh sách và các điểm song song (“**Mỗi bot AI có nhóm riêng.**”). Mỗi đoạn tối đa 1-2 cụm đậm, không đậm cả câu, không đậm chỗ đã có `code`.
- **Tên file, lệnh, header, tên bot, mã** dùng `code` (nền xám sẵn của giao diện); không thêm nền màu khác.
- **Trích dẫn nguyên văn ngắn từ nguồn** (thường tiếng Anh): *in nghiêng trong ngoặc kép*, kèm nghĩa tiếng Việt trong ngoặc đơn khi người đọc cần (*"These rules are not a form of access authorization"* (các luật này không phải cách cấp quyền truy cập)). Trích dài trên một câu thì dùng blockquote. Không dùng đậm cho trích dẫn.
- Tiêu đề H2 tự có liên kết neo (`#id`), không cần thêm.
- Hai quy tắc này không mâu thuẫn với mẫu 20 của `vn-humanize` (đậm trang trí): đậm có lý do ở trên là hợp lệ, đậm rải rác thì bỏ.

## Thuật ngữ: bảng `glossary_terms` và `[[slug]]` (chủ blog chốt 21/12/2026)

Blog chủ yếu về công nghệ, nên thuật ngữ nào người mới có thể chưa biết thì **không giải thích dài trong thân bài**, mà đánh dấu để người đọc bấm vào xem (nghĩa ngắn trong khung nhỏ, nghĩa đầy đủ ở `/thuat-ngu/<slug>`). Thuật ngữ là chủ đề chính của bài thì vẫn định nghĩa trong bài như thường.

- **Cú pháp:** `[[slug]]` hiện chữ của thuật ngữ; `[[slug|chữ hiển thị]]` khi cần giữ đúng chữ trong câu (hoa thường, dạng tiếng Việt, slug có gạch nối như `http-429`). Slug lạ không báo lỗi, chỉ hiện chữ thường.
- **Kết quả:** lần đầu trong bài là chữ gạch chấm kèm dấu `?` nhỏ, bấm mở khung giải thích; các lần sau tự thành link tới trang thuật ngữ. **Chỉ đánh dấu lần đầu**, các lần sau cứ viết chữ thường.
- **Không đánh dấu** trong tiêu đề, khối code, `code` inline, khung `> [!SUMMARY]`, chú thích ảnh, **mục Câu hỏi thường gặp** (dữ liệu FAQPage gửi Google giữ nguyên `[[...]]`, gặp 23/12/2026), và **dòng của bảng** (dấu `|` của `[[slug|chữ]]` làm vỡ ô bảng). Không đánh dấu ở đoạn bài tự định nghĩa thuật ngữ đó. Khoảng tối đa 8 chỗ mỗi bài, ưu tiên từ dễ làm người mới vấp.
- **Thuật ngữ phải có sẵn trong bảng:** thêm vào `backend/data/glossary.json` (`slug`, `term`, `short_desc` 1-2 câu, `body_md` 3-6 câu kèm một ví dụ đời thường, giọng như bài blog, không hứa quá), rồi `cd backend && npx tsx scripts/import-glossary.ts`. Trước khi deploy bài phải nhập cả trên VPS (đổi schema: hỏi chủ blog). Định nghĩa không chắc thì tra nguồn hoặc bỏ, đừng viết theo trí nhớ.
- **Với bài mới:** viết xong, quét thuật ngữ rồi đánh dấu, rồi mới chấm điểm và chạy `check-post.ts`. Nghĩa đã được giải thích ngay tại chỗ (“**X là** …”) thì không đánh dấu thêm.
- Chưa deploy code tính năng này thì bản chạy cũ (cổng 3000 ở máy chủ blog) hiện thô `[[...]]`; kiểm bằng bản có code mới.

## Khối nhấn: callout và câu chốt (rất tiết chế)

Học từ 200lab (khảo sát 20 bài: chỉ 3 bài có callout, 5 bài có câu chốt, mỗi loại đúng một khối). Khối nhấn có tác dụng vì hiếm; dùng nhiều thì mất tác dụng.

- **Cú pháp:** `> [!TIP]`, `> [!NOTE]`, `> [!WARNING]` hoặc `> [!CAUTION]` ở dòng đầu, câu nội dung ở dòng `>` kế tiếp. Blockquote thường (`> ...`) là **câu chốt**. Không dùng emoji; nhãn (Mẹo, Lưu ý, Cảnh báo, Nguy hiểm) do giao diện tự thêm.
- **Callout** chỉ cho điều người đọc dễ làm sai hoặc mất (tiền, dữ liệu, bảo mật) nếu lướt qua: WARNING/CAUTION cho rủi ro, TIP cho mẹo đổi cách làm, NOTE cho điều kiện hoặc ngoại lệ. Một đến hai câu, không code block, không danh sách, không tiêu đề.
- **Câu chốt:** luận điểm của bài viết lại thành 1-2 câu, đặt cuối một phần lớn hoặc gần Kết luận, không lặp nguyên văn Kết luận.
- **Giới hạn:** tối đa 1 callout và 1 câu chốt mỗi bài; bài tin hoặc bài ngắn có thể không cần; không đặt hai khối nhấn liền nhau; không dùng thay đoạn văn thường; không in đậm cả câu để "nhấn thêm".

## Hình minh họa (linh hoạt, không bắt buộc)

Bài không cần ảnh để "cho đẹp". Thêm ảnh khi ảnh cho người đọc hiểu nhanh hơn chữ; bỏ ảnh khi một đoạn văn hoặc một bảng đã đủ.

**Cần ảnh khi nội dung thuộc một trong 5 dạng:**

| Dạng nội dung | Ảnh nên vẽ | Ví dụ |
|---|---|---|
| Cấu trúc/bố cục (bit, byte, field, thành phần) | Sơ đồ có nhãn từng phần, tô nổi phần quan trọng | Cấu trúc UUID: ô version, ô variant |
| So sánh nhiều đối tượng cùng thuộc tính | Các thanh/khối xếp song song cùng thang đo | Bố cục 128 bit của v1, v4, v5, v7 |
| Luồng/vòng đời/cơ chế có thứ tự | Sơ đồ mũi tên, các bước đánh số | Hash ring: key đi theo chiều kim đồng hồ |
| Kết quả đo/demo | Biểu đồ cột hoặc thanh, số ghi ngay trên hình, khớp từng số trong bài | Thời gian insert v4 vs v7 |
| Kiến trúc/ranh giới (ai nói chuyện với ai) | Hộp và đường nối, ranh giới vẽ rõ | Container dùng chung kernel vs microVM |

**Không cần ảnh khi:** đoạn chỉ là lập luận hoặc định nghĩa; thông tin đã gọn trong bảng; ảnh chỉ lặp lại đúng câu chữ vừa viết; không có gì để chỉ trỏ.

**Quy trình chọn (làm ở bước dựng khung H2):**
1. Với mỗi H2, hỏi: "Người đọc có phải tự dựng hình trong đầu để hiểu không?" Có → đánh dấu cần ảnh.
2. Ghi mỗi ảnh một dòng mục đích: "ảnh này giúp người đọc thấy ___". Không điền được → bỏ ảnh.
3. Số lượng tham khảo: bài giải thích khái niệm 2-4 ảnh, bài tin 0-2, deep dive có demo 3-5 (gồm biểu đồ kết quả). Đây là gợi ý, thấy thừa thì bỏ, thiếu thì thêm.
4. Tìm ảnh có sẵn dùng được trước (mục “Ảnh lấy từ web”), không có mới vẽ bằng skill `blog-visuals` (kiểu `figure`). Số trên ảnh phải khớp số trong bài.

**Cách chèn trong Markdown:** `![mô tả ngắn cho alt](media/<slug>/ten-anh.avif "Chú thích: điều cần nhìn trong hình")`. Đặt ảnh **sau** câu dẫn nhắc tới nó ("Hình dưới cho thấy ..."), không đặt trước mục đầu tiên của H2. Chú thích nói điều người đọc nên nhìn, không lặp lại title ảnh. Có dòng "Nguồn ảnh: ..." **chỉ khi** ảnh trích từ bên ngoài.

**Ảnh bìa là ngoại lệ, luôn có và phải phủ hết phạm vi title:** title nói "so sánh các version" thì bìa phải thể hiện nhiều version, không chỉ một kết luận con.

## Ảnh lấy từ web (để bài đỡ nhàm, không phải ảnh nào cũng do AI hay code vẽ)

Bài nên trộn ảnh tự vẽ (sơ đồ, biểu đồ số đo) với **ảnh có sẵn trên web**: hình minh họa chính thức của dự án, slide của buổi nói chuyện, ảnh từ tài liệu gốc. Ảnh thật, có ngữ cảnh làm bài bớt đơn điệu và tăng độ tin cậy. Mục tiêu là 1-3 ảnh loại này cho mỗi bài dài, đặt cạnh ảnh tự vẽ.

**Chỉ lấy ảnh có giấy phép cho phép dùng lại.** Ngoại lệ: sơ đồ kinh điển không ghi giấy phép thì báo chủ blog rủi ro bị yêu cầu gỡ; chủ đồng ý cho ảnh đó thì dùng, ghi tác giả và link (đã đồng ý cho sơ đồ Clean Architecture của Robert C. Martin, 19/12/2026). Search Google tìm ảnh rồi tải về từ blog của người khác mà không có giấy phép là vi phạm bản quyền, kể cả khi ghi nguồn. Cho nên:

1. **Tìm ở nơi có giấy phép rõ:** trang tài liệu/blog chính thức của dự án mã nguồn mở (ví dụ go.dev, kubernetes.io, rust-lang.org), slide hội nghị mà tác giả công khai, Wikimedia Commons, Unsplash/Pexels, ảnh gắn CC BY / CC BY-SA / CC0. Dùng WebSearch với `site:` hoặc `allowed_domains` để khoanh vùng; thêm từ khóa "license", "CC BY", "images".
2. **Đọc giấy phép của đúng ảnh đó**, không suy từ giấy phép của cả website. Ghi lại: tên giấy phép (và phiên bản), tác giả, URL trang chứa ảnh. Không tìm được giấy phép thì **không dùng**.
3. **Bỏ qua:** ảnh trong blog cá nhân/công ty không ghi giấy phép, ảnh stock trả phí, ảnh chụp màn hình sản phẩm của hãng khác, ảnh có watermark, ảnh có mặt người thật. Muốn nhắc ý của một bài blog thì **link tới bài đó và tự vẽ lại hình** bằng skill `blog-visuals`, không tải ảnh về.
4. **Tải về host trên site của mình** (`media/<slug>/`), không hotlink sang trang khác (trang gốc đổi hoặc xóa ảnh thì bài vỡ). Đặt tên file có nghĩa, kiểm tra ảnh mở được và đủ nét, mở ra xem bằng mắt trước khi chèn.
5. **Ghi nguồn ngay dưới ảnh** theo mẫu: `Hình n. <điều cần nhìn>. Ảnh: <tác giả>, <giấy phép>, <tên trang nguồn> (<URL>).` Giấy phép yêu cầu ghi công (CC BY) thì bắt buộc có tác giả và giấy phép. Nếu mình chỉnh sửa ảnh (cắt, tô màu), ghi thêm "đã chỉnh sửa".
6. **Ảnh trang trí không thay cho ảnh giải thích.** Ảnh có sẵn phải chỉ ra một ý trong bài (một khái niệm, một cảnh minh họa), không chèn cho đẹp. Số đo và cơ chế cụ thể vẫn dùng ảnh tự vẽ để khớp từng số trong bài.
7. **Ghi vào `## Nguồn tham khảo`** một dòng cho mỗi nguồn ảnh: "Tên nguồn: ảnh dùng cho hình n, giấy phép ...".

**Ví dụ (bài về goroutine):** slide "Concurrency is not Parallelism" của Rob Pike trên go.dev có các hình gopher của Renée French (CC BY 4.0): một gopher chở sách tới lò đốt, rồi thêm gopher thứ hai chở song song. Hình này giải thích "concurrency là chia việc thành các phần độc lập" bằng đời thường, nên đặt ở mục mở bài của bài goroutine, bên cạnh sơ đồ G-M-P tự vẽ và biểu đồ số đo.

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

## Case study phải là chuyện có thật (chủ blog chốt 20/12/2026)

Khi đề bài đòi case study, hoặc bài giải thích một loại lỗi hay kiến trúc, demo tự dựng **không thay được** sự cố thật (bị chê “chỉ giả lập”). Làm ngay từ bản đầu:

- Tìm bài mổ xẻ từ chính đơn vị gặp sự cố (engineering blog, security advisory); đọc được bản gốc mới dùng, không kể theo trí nhớ.
- Kể: chuyện gì xảy ra, khi nào, phạm vi, cơ chế, cách sửa, bài học. Rút gọn hay đặt tên nhân vật thì nói rõ.
- Dựng lại phần lõi bằng code chạy được. Demo tự dựng giữ lại làm phần “tự dựng lại”, không gọi là case study.

## Phong cách giải thích đã duyệt: cách cũ rồi mới tới giải pháp (chủ blog chốt 20/12/2026)

Bài mẫu: `race-condition-la-gi` (chủ blog khen “hay rồi” sau nhiều vòng). Dùng cho mọi bài có đưa giải pháp.

**Trục bài**
- **Một ví dụ xuyên suốt** từ mở bài tới kết (10 chiếc tai nghe, 100 người mua), nhân vật có tên (An, Bình). Tình huống khác chỉ thêm một mục ngắn “cùng lỗi này ở ...”.
- **Chủ đề phụ thì bỏ hoặc để bài khác.** Đề bài liệt kê nhiều thứ mà gom hết sẽ mất trọng tâm: nói trước cho chủ blog chọn.

**Mỗi giải pháp đi đúng thứ tự, không nhảy thẳng vào giải pháp**
1. Tình huống đời thường.
2. **Sơ đồ luồng của cách cũ**, có ô chỉ đúng chỗ hỏng (“KẼ HỞ”).
3. **Code cách cũ**, viết tử tế như người ta hay viết, không dựng cho dở.
4. Nó hỏng ở đâu, vì sao test một mình không thấy, kết quả chạy thật.
5. Cách sửa nửa vời mà người đọc dễ nghĩ tới (ví dụ mutex khi có hai server) và vì sao chưa đủ, nếu có.
6. **Sơ đồ luồng của cách mới** cùng kiểu, rồi code đầy đủ thành hàm có tên.
7. Giải thích từng khúc code, chỉ đúng dòng khác với cách cũ, kết quả chạy.

**Chi tiết và giọng văn**
- Văn nói, như đang kể cho đồng nghiệp: câu hỏi ngắn (“đúng không?”, “vậy lúc đó thì sao?”), ví dụ đời thường. Vẫn chính xác.
- Đủ chi tiết: “gọn” là bỏ chủ đề phụ, **không** phải bỏ lời giải thích.
- Code ví dụ chỉ giữ thứ cần để thấy lỗi, không dùng kỹ thuật làm người đọc phải giải mã. Đoạn test phải gọi đúng hàm đang bị kiểm và đưa dữ liệu về ban đầu trước mỗi lượt.
- Mỗi vấn đề nêu ra phải kèm cách giải.

**Sơ đồ:** theo mục “sơ đồ luồng” của `blog-visuals`; không dùng bảng theo thời gian hay hai cột chữ.

## Bài hướng dẫn: viết cho người mới học, đi từ dễ tới khó (chủ blog chốt 21/12/2026)

Bản đầu bài Pay2S thiên về dân server (mở tunnel, HMAC, IPN, cron ngay từ đầu), chủ blog nhận xét “khó quá, sợ người mới không nhận ra”. Cách đúng:
- **Giả định người đọc mới học:** mỗi thuật ngữ (webhook, cron, endpoint, HMAC) có một câu giải thích bằng đời thường ở lần đầu; việc không cần ngay thì không đặt ở phần chuẩn bị.
- **Đi theo bậc:** thử không cần code → code ngắn nhất chạy được → phần bền hơn (cron) → phần nâng cao ở cuối, gọn, có nhãn. Công cụ thử có sẵn của nhà cung cấp (không cần dựng server) ưu tiên hơn bắt người đọc cài tunnel.
- **Phần nâng cao** (chữ ký, cổng thanh toán) viết ngắn, không dồn code; bài vẫn đọc hiểu được nếu bỏ qua nó.

## Bài hướng dẫn tích hợp: code phải dựng lại được từ con số không (bài Pay2S, 20/12/2026)

Bản đầu trích từng khúc code bị chấm 7,5: thiếu `express.json()`, hàm cron không ai gọi. Bài hướng dẫn phải có: điều kiện cần, lệnh cài, mẫu `.env`, file đầy đủ (trích nguyên từ file đã chạy đầu cuối, kể cả dòng gọi hàm) và lệnh thử ở máy.

## Demo chạy đồng thời (rút từ bài race condition, 20/12/2026)

- **Giải thích vì sao một bản sửa có tác dụng thì phải thử đúng kịch bản đó.** Đã viết “request xếp hàng ở dòng của lớp” trong khi phép thử dùng mã lớp không tồn tại, nên sai nguyên nhân.
- **`go run -race` trên Windows máy này hay lỗi** `ThreadSanitizer failed to allocate`: chạy trong WSL Ubuntu (tải Go vào `/tmp`).
- **Demo database** dùng instance MySQL tạm (mysqld của Laragon, datadir trong scratchpad, cổng riêng), không đụng DB của blog; xong thì tắt.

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
| Sự nghiệp | `freelance-lap-trinh-bao-gia` |
| Deploy, hosting | `deploy-len-vercel` |
| AI tìm kiếm, GEO | `geo-la-gi` (bài gốc), `agent-readiness-la-gi`, `robots-txt-cho-ai-crawler` (robots.txt, giới hạn bot AI) |
| AI và kiểm chứng code | `rattle-la-gi` |
| AI agent và MCP | `mcp-la-gi` (bài gốc), `cloudflare-code-mode-mcp`, `agent-readiness-la-gi` |
| Frontend, trợ năng | `web-accessibility-la-gi` (bài gốc), `agent-readiness-la-gi` |
| Bình luận, kiểm duyệt | `chan-binh-luan-tuc-tiu` (bài gốc), `oauth-la-gi` |
| Thanh toán tự động | `thanh-toan-tu-dong-pay2s` |
| Backend khác | `uuid-la-gi`, `goroutines-la-gi`, `synchronous-va-asynchronous-la-gi`, `clean-architecture-la-gi`, `httpsms-la-gi` |

Bài tin chen ngang cụm (như Chrome P-256) vẫn link về bài gốc của cụm và được bài gốc link lại. Link chỉ thêm khi hai bài thật sự liên quan, không thêm cho đủ số lượng.

## Dùng Chrome của chủ blog làm bằng chứng

Khi bài nói về một công cụ hoặc trang web (kiểm tra SSL, Agent Readiness...), mở công cụ trong Chrome của chủ blog (`claude-in-chrome`), chạy trên một ví dụ **bị ảnh hưởng** và một ví dụ **không bị**, chụp màn hình phần có kết quả (cuộn tới bảng chính, không chụp quảng cáo) rồi chèn làm hình có chú thích “Hình n.”. Đây là dấu vết trải nghiệm thật (câu 18). Chạy thêm một lệnh đối chứng độc lập (ví dụ `openssl`) để không dựa vào mỗi một công cụ. Chỉ dán tên miền công khai vào công cụ ngoài; không đưa dữ liệu riêng tư.

## Nguồn và độ chính xác

- Ưu tiên nguồn gốc: paper, docs chính thức, bài công bố của hãng. Blog thứ cấp chỉ để tìm đường tới nguồn gốc.
- Mỗi con số/ngày/tên version trong bài phải truy được tới nguồn đã đọc. Không tự bịa số, không "ước lượng cho đẹp".
- `## Nguồn tham khảo` ngắn, thường 3-5 dòng: chỉ liệt kê nguồn mà một con số, một khẳng định hoặc một ảnh trong bài dựa vào. Không thêm tài liệu "để tham khảo thêm", không liệt kê bài mình chỉ đọc lướt hay chỉ lấy dàn ý. Mỗi dòng "Tên nguồn: nó dùng để làm gì trong bài" (ví dụ "Firecracker, paper NSDI '20: lý do thiết kế microVM").
- Không truy cập được nguồn/không chạy được demo: không bịa số. Viết phần định tính, gắn `[CẦN NGUỒN]` hoặc `[CẦN SỐ ĐO]` ngay chỗ cần. Không nói trong bài rằng "bài chưa có demo / không có số đo" (người đọc không cần biết). Tình huống giả định chỉ ghi "giả sử" khi người đọc dễ tưởng là số thật.
- **Bài so giá, mã giảm giá (bài mua tên miền, 23/12/2026):** thử mã trong giỏ hàng, mở phần điều khoản của mã (giới hạn số lượt, chỉ năm đầu) và ghi giá gia hạn cạnh giá khuyến mãi; ghi VAT/phí cho **từng** bên trong bảng và hình, không chỉ một bên; cảnh báo không hoàn tiền, khóa chuyển trước bước trả tiền.
- Meta description đặt ngay dưới title, dòng `**Meta description:** ...`.
- Khi nguồn mâu thuẫn hoặc thiếu, ghi cả hai và nói mình chọn theo nguồn nào, vì sao.
- Bài tin có ngày công bố ở đoạn đầu; nếu nội dung có thể đổi (giá, beta), ghi "tại thời điểm viết".

## Viết bài dựa trên tài liệu của người khác (ebook, sách, khóa học, bài blog)

Mục tiêu: không vi phạm bản quyền, không bị người đọc bắt bẻ, và vẫn đáng xếp hạng. Ghi nguồn không biến việc chép thành hợp lệ.

**Bản quyền** (Luật Sở hữu trí tuệ, [văn bản hợp nhất](https://datafiles.chinhphu.vn/cpp/files/vbpq/2026/10/160-vbhn-vpqh.signed.pdf); đây không phải tư vấn pháp lý):
- Điều 25 khoản 1 điểm đ cho trích dẫn hợp lý để bình luận, giới thiệu, minh họa, không làm sai ý tác giả, và **phải nêu tên tác giả, nguồn gốc**. Điều 15 khoản 3 không bảo hộ quy trình, phương pháp, khái niệm, số liệu: được dùng ý và công thức, không được dùng lời văn, ảnh, mẫu thư, checklist nguyên bộ.
- Tự viết lại mẫu, ví dụ, sơ đồ. Không dùng ảnh trong tài liệu, không dịch hay đổi từ đồng nghĩa từng câu, không đi theo dàn ý từng mục.
- "Tải miễn phí" không có nghĩa là được đăng lại. Không đăng file, không dẫn link tải lậu; link về trang chính thức của tác giả.
- Nêu tên tài liệu (hyperlink), tác giả và đơn vị phát hành ở đoạn mở bài và trong `## Nguồn tham khảo`; chỗ nào lấy ý thì nói rõ là ý của tác giả.
- Sau lần giới thiệu đó, thân bài gọi là “tác giả” (“Tác giả khuyên ...”), không lặp “ebook khuyên ...” (chủ blog chốt 19/12/2026).
- Slug ngắn, là từ khóa cộng chủ đề (`freelance-lap-trinh-bao-gia`): không cụt đến mức không biết bài nói gì, không chép nguyên title.

**Chủ blog nói “mình đọc được ở đâu đó” (bắt buộc, chốt 19/12/2026):**
- Đoạn ngay sau khung Tóm tắt phải nói rõ là đọc được bài nào, của ai, ở đâu (link), rồi mình chia sẻ lại theo cách hiểu; nêu ý và ví dụ nào là của bài đó, phần nào mình thêm. Mẫu: bài `synchronous-va-asynchronous-la-gi` (đoạn “Mình cũng mới học Golang thôi. Hôm lướt một group...”).
- `## Nguồn tham khảo` có dòng cho bài đó.
- Chưa có tên tác giả hoặc link thì không bịa: ghi tên bài gốc và hỏi chủ blog trước khi đăng.
- Title tự đặt, không chép hay đảo chữ title nguồn: chốt trước một câu “đọc xong người đọc làm được gì”, rồi mới suy ra title.
- Một bài một ý: viết ra câu hỏi duy nhất bài trả lời; mục nào của nguồn không phục vụ câu đó thì bỏ hoặc gộp còn vài câu.

**Để không bị chửi:**
- Kiểm từng con số và lời khuyên như một khẳng định chưa được chứng minh. Số không nguồn ("90% dev", "70% tỷ lệ chốt") và lời hứa thu nhập thì bỏ.
- Đối chiếu lời khuyên với điều khoản của nền tảng (ví dụ Upwork cấm đưa liên lạc ra ngoài trước hợp đồng) và với tài liệu kỹ thuật chính thức.
- Không xui nói khống kinh nghiệm, số liệu. Thuế, pháp lý: dẫn văn bản chính thức, bảo người đọc hỏi cơ quan có thẩm quyền.
- Khác tài liệu gốc thì nói lý do, không chê tác giả.
- Không viết như thể mình đã làm điều chỉ đọc trong tài liệu.

**SEO:** theo [chính sách spam của Google](https://developers.google.com/search/docs/essentials/spam-policies), đăng lại nội dung không thêm giá trị là "scraping" kể cả khi có ghi nguồn. Mỗi bài phải có phần riêng kiểm chứng được (bảng tính đã chạy, đối chiếu tài liệu gốc, hình tự vẽ), title và H2 theo câu người đọc gõ chứ không lấy tên ebook làm title.

## Áp dụng quy tắc mới cho bài cũ

Mỗi lần quy tắc trong file này đổi, rà lại các bài đã đăng: lấy `content_md` từng bài ghi ra file nháp (thêm dòng `# title` và `**Meta description:**` ở đầu), chạy `check-post.ts` với từ khóa chính của bài, sửa mọi FAIL và các WARN mang tính hình thức (Kết luận, câu quá dài, URL trần, link nội bộ, ảnh còn dòng "minh họa"). Chỉ sửa cách trình bày và nguồn đã kiểm chứng; không bịa demo, số đo hay trải nghiệm cho bài chưa có (ghi riêng danh sách bài còn hụt câu 18 để báo chủ blog). Sửa xong ghi vào DB local, kiểm tra trên trình duyệt, chờ chủ blog OK rồi mới deploy theo `publish-flow`. Link ngược từ bài cũ sang bài mới chỉ thêm khi hai bài thật sự liên quan.

## Script kiểm bài (`scripts/check-post.ts`)

Kiểm tự động theo quy tắc của blog này (không phải luật của Google): độ dài title và meta; từ khóa ở title, 100 từ đầu, H2, meta, slug; mở bài không phải câu báo trước và có định nghĩa "**X là** ..."; có Kết luận (120-200 từ, có "Cần nhớ") và Nguồn tham khảo; số hình liên tục và khớp câu dẫn, alt, dấu `"` lạc trong chú thích; H2 nhiều chữ không có hình; có ảnh giấy phép; câu quá 30 từ; cụm cấm và emoji; URL trần; link nội bộ; khối code quá 25 dòng. Test: `node --test .claude/skills/blog-writer/scripts/check-post.test.ts`. Script chỉ bắt lỗi hình thức; đúng sai kỹ thuật và hay dở vẫn do bước 6 và 8 đảm nhiệm.

## Bài giới thiệu luật, dịch vụ hoặc công cụ (rút từ bài DMCA, 19/12/2026)

- **Giới thiệu đầy đủ trước, hướng dẫn sau.** Phần đầu trả lời: nó là gì, ra đời khi nào, hoạt động thế nào (kèm sơ đồ), cung cấp những gì (bảng dịch vụ và giá), bản miễn phí khác trả phí ra sao, làm được và không làm được gì. Xong mới tới các bước làm, gỡ lỗi và câu hỏi thường gặp.
- **Chi tiết ngay từ bản đầu**, ngang các bài nguồn chủ blog gửi: hướng dẫn chia từng bước có ảnh chụp, nêu chỗ dán mã theo từng nền tảng, mẫu nội dung cần gửi. Đừng nén thành bài tóm tắt rồi đợi bị yêu cầu viết thêm.
- **Ý chính nói ngay câu đầu**, các H2 bám theo nó. Phần chủ blog gọi là phụ thì gộp một mục “Gợi ý thêm” ngắn, không chia heading riêng.
- **Title chủ blog không chê thì giữ nguyên** khi viết lại thân bài.
- **Nguồn chủ blog gửi mà không đọc được** (403, tường đăng nhập) thì mở bằng Chrome của chủ blog (`claude-in-chrome`) để đọc; Chrome cũng không đọc được mới báo và xin họ dán nội dung.
- **Ảnh chụp trang web** chụp bằng Playwright `deviceScaleFactor: 2`, cắt đúng vùng cần xem, bỏ thông tin cá nhân, lưu AVIF chất lượng khoảng 80.
- **Tóm tắt đầu bài:** một đoạn văn thường ngay đầu bài (xem mục “Đoạn tóm tắt đầu bài và đánh số mục”).
- **Lede và meta description:** viết theo mục “Câu dưới tiêu đề” (bắt buộc đọc).
- **Dàn mục theo câu người ta gõ, đánh số:** là gì, hoạt động thế nào, áp dụng cho cái gì, miễn phí hay mất phí, vi phạm bị gì, đăng ký từng bước, báo cáo vi phạm (cách trả phí và cách miễn phí), tự kiểm tra, có nên dùng, hỏi đáp.

## Khi review/sửa bài của người khác

Trả về theo thứ tự: (1) lỗi nghiêm trọng nhất làm người đọc bỏ đi, (2) các vi phạm quy tắc trên kèm vị trí cụ thể (H2 nào, đoạn nào), (3) đề xuất sửa kèm một đoạn viết lại làm mẫu. Nói thẳng điểm yếu, không khen xã giao. Chạy qua checklist bên dưới như một bản kiểm.

## Checklist tự kiểm (qua hết mới xong)

- [ ] Có một người đọc cụ thể và một loại bài chủ đạo; mức kiến thức giả định nhất quán.
- [ ] Đáp án hoặc vấn đề xuất hiện trong 5 dòng đầu; mỗi section chỉ một khái niệm và mở bằng kết luận; khối "Đào sâu" (nếu có) có nhãn và không lấn át thân bài.
- [ ] Đã xóa qualifier và câu báo trước; không đoạn nào tồn tại "cho đủ"; mỗi khái niệm một tên.
- [ ] Title có từ khóa chính và một câu hỏi/đánh đổi.
- [ ] Mỗi giải pháp đi theo “Phong cách giải thích đã duyệt”: sơ đồ và code cách cũ, chỗ nó hỏng, sơ đồ và code cách mới, dòng nào đổi.
- [ ] Đoạn 1 là tình huống cụ thể, đoạn 2 có "X là ...", đoạn 3 nói phạm vi bài.
- [ ] Mỗi H2 là câu hỏi con; câu đầu dưới H2 trả lời nó.
- [ ] Mọi con số có nguồn hoặc điều kiện đo; dùng dấu phẩy/chấm kiểu Việt.
- [ ] Fact/suy luận/quan điểm phân biệt bằng "Theo ...", "mình đoán", "Theo mình".
- [ ] Mỗi thuật ngữ lạ có giải nghĩa lần đầu; mỗi khái niệm khó có một ví dụ đời thường.
- [ ] Có mục đánh đổi và mục "khi nào không cần / sai lầm hay gặp".
- [ ] Có ít nhất một chỗ nói thẳng giới hạn của bằng chứng.
- [ ] Demo (nếu có) ghi môi trường, chạy được, có kết quả thật.
- [ ] Khái niệm không gắn ngôn ngữ có bộ ví dụ đa ngôn ngữ: cùng logic, thứ tự cố định, khối chưa chạy ghi "chưa chạy thử", có dòng nêu khác biệt giữa các ngôn ngữ.
- [ ] Bài khái niệm ("X là gì") có `## Câu hỏi thường gặp` với 3-5 cặp `**Câu hỏi?** trả lời`, câu đầu của mỗi đáp án trả lời thẳng (có/không/con số/tên); site tự sinh FAQPage JSON-LD từ mục này.
- [ ] Có `## Kết luận` (H2) gồm tóm gọn + 3-5 bullet Cần nhớ + lựa chọn/điều kiện, 120-200 từ, không ý mới; sau đó có Đọc thêm + Nguồn tham khảo.
- [ ] Đã đối chiếu nguồn, chạy `check-post.ts` (0 FAIL, đã xem từng WARN), và bài mới đã qua một lượt đọc riêng của subagent.
- [ ] Bài thuộc một cụm chủ đề, có từ khóa chính riêng không trùng bài đã đăng, và có ít nhất một thứ riêng (demo, số đo, sự cố có ngày hoặc trải nghiệm thật).
- [ ] Đã tự chấm bảng 21 câu: không còn câu hụt, riêng #18 bài có ít nhất một dấu vết trải nghiệm thật (lệnh đã chạy, lỗi đã gặp, ảnh chụp từ lần chạy của mình).
- [ ] Bài có 3-6 tag đúng chủ đề (nguồn của thẻ `keywords`); sau deploy `curl` trang bài thấy đủ `robots`, `googlebot`, `publisher`, `author`, `keywords`, và `curl -I` thấy header `X-Robots-Tag`.
- [ ] Không còn từ cấm (cường điệu, lời chào sáo, emoji).
- [ ] Khối nhấn: tối đa 1 callout và 1 câu chốt, mỗi khối có lý do (rủi ro thật hoặc luận điểm chính); không có khối nào chỉ để trang trí.
- [ ] Đã duyệt từng H2 theo bảng "Hình minh họa": mỗi chỗ cấu trúc/so sánh/luồng/kết quả đo có ảnh, hoặc có lý do rõ để không cần.
- [ ] Ảnh bìa (qua skill `blog-visuals`) đọc lên khớp với **toàn bộ** title, không chỉ một phần.
- [ ] Bài dài có trộn ảnh có sẵn (có giấy phép) với ảnh tự vẽ; mỗi ảnh có sẵn đã đọc giấy phép, tải về `assets/`, ghi tác giả + giấy phép + URL dưới ảnh và trong Nguồn tham khảo. Không tải ảnh từ blog không rõ giấy phép.

## Lỗi hay gặp

| Lỗi | Sửa |
|---|---|
| Mở bài bằng "Trong thời đại AI..." | Mở bằng sự kiện có ngày/số cụ thể |
| Định nghĩa nằm ở giữa bài | Chuyển lên đoạn 2 |
| H2 là danh từ chung ("Tổng quan", "Kết luận") | Viết lại thành câu hỏi có từ khóa |
| Đoạn dài 8 câu nhiều ý | Tách theo ý, mỗi đoạn 2-4 câu |
| Giọng quá thân mật (nha, nhé mỗi đoạn) | Giữ tối đa 1-2 lần |
| Nêu số liệu không nguồn | Thêm "Theo ..." hoặc bỏ |
| Chỉ có ưu điểm | Thêm mục đánh đổi |
| Không có Kết luận, hoặc Kết luận chỉ lặp nguyên văn / kêu gọi chung chung | `## Kết luận` gồm tóm gọn, bullet Cần nhớ cụ thể (kèm số), lựa chọn + điều kiện áp dụng |
| Đầu bài giải thích quá cơ bản, giữa bài nhảy cóc kiến thức nền | Chốt một người đọc, giữ mức nhất quán |
| Trộn tutorial với explanation (20 bước cài đặt giữa bài giải thích) | Tách bài hoặc link sang bài khác |
| Ví dụ giả (Animal/Dog), ẩn dụ dài nhiều đoạn | Dùng code dev thực sự viết; ẩn dụ một ý |
| Khối "Đào sâu" dài hơn thân bài | Tách thành bài riêng |

- **Bài hướng dẫn thủ tục, đăng ký, dùng dịch vụ: người đọc thường không biết code (chủ blog chốt 21/12/2026, bài đăng ký Bộ Công Thương).** Dùng thao tác bằng chuột và phím tắt quen thuộc (Ctrl+P, menu có sẵn, từng bước đánh số), không đưa dòng lệnh hay code dù mình làm bằng lệnh. Cách bằng lệnh chỉ nhắc một dòng nếu thật sự có ích.
