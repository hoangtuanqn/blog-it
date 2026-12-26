---
name: blog-visuals
description: Use when creating a cover image (ảnh bìa, thumbnail, og:image) or an in-article illustration, diagram or chart for a Vietnamese tech blog post - 1280px wide, academic white "sci" theme for figures and teal "ocean" theme for covers and homepage thumbnails (older cream "paper" theme still available), Vietnamese labels - including prompts for AI image models and rendering from HTML/SVG templates. Kích hoạt cả khi người dùng nói làm thumbnail, tạo ảnh bìa, vẽ ảnh minh họa, vẽ sơ đồ cho bài.
---

# Blog Visuals (bìa và ảnh minh họa)

## Overview

Mỗi ảnh **kể một ý bằng một hình**: vẽ tay kiểu whiteboard, chữ Việt rõ, đúng một màu nhấn. Người xem lướt feed phải hiểu bài nói về cái gì trong 2 giây. Dùng cùng skill `blog-writer` (title và ý chính của ảnh lấy từ bài).

Chọn ảnh nào, lấy ảnh có giấy phép ở đâu, chèn vào bài ra sao: `references/anh-trong-bai.md`.

## Chọn kiểu

| Loại | Cách dựng | Bố cục |
|---|---|---|
| **Bìa** (1280x720, cũng là `og:image`) | `draw.js` + `build.py --theme ocean --height 720` | Tiêu đề chữ viết tay lớn bên trái (từ khóa vàng, gạch chân), sơ đồ thật của chủ đề bên phải, khung chú thích dưới cùng |
| **Ảnh trong bài** | `draw.js` + `build.py --theme sci`; biểu đồ số đo: Đường C | Không title, chỉ sơ đồ/biểu đồ có nhãn; rộng 1280, cao tùy nội dung. Chú thích viết ở Markdown, không vẽ vào ảnh |

Thumbnail dọc 9:16 cho TikTok, Shorts: skill `video-post`, chỉ làm khi chủ yêu cầu.

`explainer` và `news` (theme `paper`) là kiểu cũ: chỉ dùng khi chủ blog yêu cầu.

## Thông số thiết kế

| Mục | Giá trị |
|---|---|
| Kích thước | bìa 1280x720; ảnh trong bài 1280xH. Lưu AVIF (mục "Định dạng ảnh"); bìa giữ thêm PNG cho `og:image` |
| Theme | `sci` (ảnh trong bài: nền trắng, mực navy `#1e2a5a`, nhấn cam `#c2410c`), `ocean` (bìa: nền `#0e7490` có vệt sáng góc phải trên, chữ `#f2fbfa`, nhấn vàng `#fbbf24`). Bảng màu nằm trong `scripts/render.py` (`THEMES`); `build.py` tự đưa màu mực và màu nhấn vào `draw.js`, không gõ mã màu tay |
| Màu nhấn | **một** màu mỗi ảnh, cho đúng thứ cần chú ý |
| Chữ | Patrick Hand (viết tay, có dấu Việt); mã, lệnh dùng JetBrains Mono |

Máy offline thì phông rơi về phông hệ thống, độ rộng chữ khác đi: xem lại tràn nhãn.

## Phong cách vẽ tay (hiện hành từ 17/12/2026, dùng cho mọi sơ đồ và bìa)

Chủ blog duyệt kiểu "whiteboard viết tay": nét hai lớp hơi rung, hộp bo góc, mũi tên cong đầu mở, icon nguệch ngoạc, chữ viết tay. Bản trước (bộ lọc `feDisplacementMap`) bị chê xấu vì bóp méo cả chữ; kiểu đúng là vẽ bằng **rough.js** thật như Excalidraw. Quy tắc tổng hợp từ các skill cộng đồng đã đọc (không cài): [muthuishere/hand-drawn-diagrams](https://github.com/muthuishere/hand-drawn-diagrams) (MIT), plugin excalidraw của [agents365-ai/365-skills](https://github.com/agents365-ai/365-skills), [hand-drawn-infographic-creator](https://github.com/curiositech/some_claude_skills) (MIT).

**Cách vẽ:** viết file `draw.js` dùng hàm trong `scripts/sketch/rd.js`, rồi chạy (từ thư mục skill):
`python -I scripts/sketch/build.py draw.js out.png --w 1280 --h <cao> --theme sci` (bìa: `--theme ocean --height 720`, viewBox 1280x620).
`build.py` in `WARNING` cho mọi chữ tràn khung: sửa hết.
Muốn cắt khoảng trắng: dòng đầu `draw.js` đặt `svg.setAttribute("viewBox","0 <y0> 1280 <h>")` và truyền `--h` bằng `<h>`.

**`text()` mặc định canh giữa:** chữ canh trái phải truyền `{anchor:"start"}`, nếu không sẽ bị cắt mép hoặc đè lên nét.

**Hàm có sẵn (rd.js):** `cfg({ink,acc,halo})` (màu theme đã đặt sẵn, chỉ gọi khi cần đổi), `rrect(x,y,w,h,opts,r)`, `line`, `circle(cx,cy,đường kính)`, `ellipse`, `path(d)`, `text(x,y,chuỗi,cỡ,{anchor,fill,bold,mono,sans,halo})`, `arrow(x1,y1,x2,y2,{bend,stroke,dash,sw})`, `num(x,y,n,màu)` (huy hiệu số), icon `iBrowser iDb iLock iServer iTerm`, `table(x,y,độ-rộng-cột[],cao-hàng,hàng[][],{size,accent:[[r,c]]})`. Mọi nét đi qua rough.js (độ rung `roughness` 1,1; `strokeWidth` 3; `seed` tăng dần nên ảnh vẽ lại giống hệt).

**Doodle cho bớt nhàm (dùng tiết chế):** `sparkle` (tia sáng nhỏ), `check`/`cross` (dấu tích, dấu X), `strike` (gạch bỏ, cho phiên bản cũ hoặc thứ không còn dùng), `marker` (nền nhấn nhạt), `sticky` (giấy ghi chú dán nghiêng, thay cho chú thích bên lề), `stamp` (con dấu tròn), `G(transform, fn)` và `ico(x,y,tỉ-lệ,fn)` để xoay hoặc thu nhỏ một nhóm; icon thêm `iEye(…,slash) iShield iCloud iCube iClock iCalendar iFile iGlobe`. Quy tắc: **mỗi hình 1-2 loại doodle**, không lặp cùng một loại ở ba hình liền nhau, không thêm doodle nào mang nội dung mới (con số, khẳng định) chưa có trong bài. Ví dụ đã dùng ở bài TLS: gạch bỏ SSL 2.0-TLS 1.1 và tia sáng ở TLS 1.2-1.3 (hình lịch sử); dấu tích và dấu X ở ô kết luận (bảng); giấy dán cho chú thích "Từ ServerHello trở đi..." (handshake); con dấu "TIN CẬY" cạnh gốc (chuỗi chứng chỉ); mốc 16/01, 16/02 và icon lịch (hình 90 ngày).

**Bảng màu và chữ:**
- Nền trắng (`sci`): mực navy `#1e2a5a`, nhấn cam `#c2410c`, nền nhạt `#e9eef5` (hộp thường) và `#fdeee3` (hộp nhấn), chữ phụ `#4a557f`. Bìa `ocean`: mực `#f2fbfa`, nhấn vàng `#fbbf24`, chữ phụ `#d3f0f5`.
- **Một màu nhấn**, dùng cho 1-2 thứ (bên chính, bản tin quan trọng, ô "Có"). Màu nhấn đi cùng viền cam + nền cam nhạt như mẫu của chủ blog.
- **Chữ viết tay Patrick Hand** (có dấu Việt; chỉ một độ đậm nên tăng đậm bằng `bold:0.8` cho nhãn, `bold:2.5-3` cho tiêu đề bìa). Mã, lệnh, đường dẫn dùng `mono:true`. Cỡ trên khung 1280px: tiêu đề hộp 36-44, nhãn 30-34, mô tả phụ 26-30; không nhỏ hơn 26 (phông này thấp, nhỏ hơn sẽ khó đọc). Chữ **không** đi qua bộ lọc rung.
- **Bìa:** tiêu đề cũng bằng chữ viết tay (từ khóa vàng, gạch chân vẽ bằng `arrow` cong nét 5), sơ đồ bên phải cỡ lớn, một khung chú thích ở dưới; không nhãn dán, không thẻ trắng (trông như ảnh AI).

**Quy tắc bố cục (từ các skill cộng đồng):**
- Nhãn 1-5 từ mỗi hộp; chú thích dài đặt ở khung dưới cùng hoặc chữ trôi tự do, không nhồi vào hộp. Hộp chỉ cho thành phần thật; mốc thời gian và cây dùng đường + chữ trôi.
- Bộ hình lặp lại ít: chữ nhật = bên hoặc bước, mũi tên = đi, đường nét đứt = đường dọc hoặc việc phụ. Icon nhỏ kiểu nguệch ngoạc, một bộ icon duy nhất trong cả bài, không dùng bộ icon bóng bẩy.
- Khoảng cách hai phần tử tối thiểu 40px; không nhãn chạm đường dọc hoặc hộp khác (lỗi hay gặp khi nhãn dài ở sơ đồ tuần tự: rút ngắn nhãn, đặt huy hiệu số ở đầu mũi tên, chữ bắt đầu sau huy hiệu).
- Nét dày/mảnh theo cấp bậc: hộp chính 3,2-3,4; đường dọc và chi tiết 2,4-2,8; nét nhấn tối đa 2-3 chỗ mỗi hình.
- Bảng dùng `table()` (hàng tiêu đề nền nhạt, ô nhấn chữ cam đậm), không dựng bảng bằng từng hộp.
- Ảnh nào cũng qua mục "Visual QA" trước khi chèn.

## Quy ước theo loại ảnh

- **Biểu đồ số đo:** có trục, vạch chia, đơn vị; hiện cả từng lần chạy (chấm) lẫn trung bình (thanh) kèm điều kiện đo (n, môi trường). Sơ đồ cơ chế thì không ghi "minh họa", "không phải số đo", ở ảnh lẫn chú thích.
- **Chú thích đánh số "Hình n."** trong Markdown; ảnh dựa trên chuẩn thì dẫn mục ("RFC 9562, mục 5.1"). Ảnh tự vẽ không ghi "Nguồn ảnh".
- **Thumbnail trang chủ (hàng loạt):** 2 cột, trái là tiêu đề và dòng mô tả (từ excerpt), phải là hình line-art theo chuyên mục, vạch dọc mờ ở giữa. Site đã phủ chip chuyên mục ở góc trái trên nên không vẽ nhãn chuyên mục và chừa 110px phía trên.
- Viết theme mới trong `render.py`: `glow` chỉ được là **một** lớp gradient (CSS `background: màu lớp1, lớp2` sai cú pháp khi màu đứng trước nhiều lớp).

## Quy ước vẽ sơ đồ (cập nhật 17/12/2026)

Học từ bộ skill [diagram-design](https://github.com/cathrynlavery/diagram-design) (MIT, 82,5k sao khi kiểm tra): chỉ lấy quy ước, **không cài** skill (cỡ chữ mặc định 8px trên khung 960px là quá nhỏ cho ảnh trong bài; phụ thuộc Google Fonts, Chromium của Playwright; trùng nhiệm vụ với skill này). Đã dùng thật cho các hình handshake TLS, luồng ACME và sơ đồ chọn nơi cấp chứng chỉ của bài `tls-ssl-la-gi`.

**Sơ đồ tuần tự (giao thức, luồng gọi giữa các bên):**
- Các bên là ô ở hàng trên, mỗi bên một **đường dọc nét đứt** (lifeline). Thời gian chảy từ trên xuống; không bao giờ vẽ mũi tên đi lên.
- **Bản tin gọi:** nét liền, đầu mũi tên đặc. **Bản tin trả lời:** nét **đứt**, đầu mũi tên đặc. **Bản tin một chiều (async):** nét đứt, đầu mũi tên rỗng. Không dùng đầu rỗng cho trả lời.
- **Thanh activation** (hình chữ nhật hẹp, nền mờ) trên đường dọc của bên đang giữ quyền điều khiển.
- **Khung nhóm** (viền mờ, nền ink 2%) bao một đoạn có chung đặc điểm (ví dụ "ĐÃ MÃ HÓA"); nhãn là tab chữ mono viết hoa **nằm trên mép khung**, không đè lên mũi tên. Tối đa một khung mỗi hình, không lồng.
- **Mô tả bản tin đặt TRÊN mũi tên của nó** (tên in đậm, dòng mô tả nhỏ dưới tên, rồi mới đến mũi tên). Không đặt mô tả dưới mũi tên: người đọc sẽ không biết nó thuộc mũi tên trên hay dưới. Nhãn không được nằm đè lên đường dọc của bên khác.
- **Giới hạn:** tối đa 5 đường dọc và 12 bản tin mỗi hình; vượt thì tách thành hai hình (luồng chính và luồng lỗi). Khoảng cách giữa hai nhóm bản tin tối thiểu 90px trên khung 1280px.

**Màu nhấn và mật độ:**
- Màu nhấn dành cho **1-2 phần tử**: bên chính (viền cam) và một bản tin quan trọng nhất (mũi tên cam). Dùng cho 5 phần tử là mất tín hiệu.
- Mật độ mục tiêu 4/10: chưa quá 9 nút mỗi hình; hai nút luôn đi cùng nhau thì gộp; đường nối nào người đọc tự suy ra được thì bỏ. Trước khi vẽ tự hỏi "hình này dạy thêm gì so với một đoạn văn hoặc một bảng?". Không trả lời được thì không vẽ.

**Thành phần để đỡ nhàm (dùng tiết chế, mỗi hình thêm một hai thứ, bài nào cũng không dùng đủ):**
- **Icon:** thư viện Tabler Icons (MIT, 24x24, nét 1,5px, `currentColor`), phóng khoảng 1,5 lần trong ô của bên tham gia (laptop, server, ổ khóa). Chỉ dùng icon chung; logo hãng chỉ khi có file chính thức và giấy phép rõ.
- **Chú thích bên lề:** chữ nghiêng 20px, đường dẫn nét đứt cong, chấm cam ở đầu trỏ. Cần chừa lề phải khoảng 240px nên chỉ dùng cho hình có chỗ trống. Tối đa một chú thích mỗi hình.
- **Xen kẽ dạng hình:** không để ba hình liên tiếp cùng một khuôn (sơ đồ tuần tự, bảng, sơ đồ chọn, biểu đồ). Sơ đồ chọn theo hoàn cảnh (cây quyết định) là một dạng hữu ích cho phần "nên dùng cái nào".

**Cỡ chữ và kiểm tra:**
- Cỡ chữ theo mục "Rõ trong 3 giây"; không dùng thang chữ 8-11px của skill gốc.
- Bo góc nhẹ 4-6px chấp nhận được cho ô sơ đồ tuần tự; hình bit/byte và bảng vẫn dùng góc vuông.
- Script tự kiểm của diagram-design (`self_check.py`, `verify_geometry.py`) báo sạch cả khi khung đè lên chữ, nên **bắt buộc mở ảnh ra xem** sau mỗi lần vẽ: mũi tên không xuyên chữ, khung/tab không đè đầu mũi tên, chú thích không chạm mép.
- Chụp PNG bằng Chrome hoặc Edge có sẵn, không cần Playwright: `chrome --headless=new --disable-gpu --hide-scrollbars --virtual-time-budget=6000 --window-size=1280,<cao> --screenshot=<ra.png> file:///<đường-dẫn.html>`. Font Be Vietnam Pro (chữ), JetBrains Mono (tên bản tin, mã); kiểm tra chữ có dấu hiển thị đúng.

**Đã khảo sát và không dùng** (17/12/2026): `excalidraw-diagram-skill` (không có giấy phép, tải bundle từ esm.sh khi render, chữ Việt chưa kiểm), `claude-code-og-image-skill` (chỉ chạy trên macOS; SKILL.md yêu cầu chèn quảng cáo gói trả phí sau mỗi tác vụ), `canvas-design` của Anthropic (làm poster nghệ thuật "90% hình, 10% chữ", ngược với yêu cầu bìa phải nêu rõ chủ đề). Gặp skill ảnh mới thì khảo sát tương tự: đọc giấy phép, script có gọi mạng hay chạy lệnh không, có hỗ trợ chữ Việt không, rồi chỉ lấy quy ước đáng học.

## Rõ trong 3 giây (mọi ảnh)

- **Một ảnh một ý.** Không viết được ý đó trong một câu thì tách ảnh.
- Nhãn 1-3 từ; giải thích dài xuống chú thích Markdown.
- **Chữ trên hình dùng đúng thuật ngữ của bài** (cùng chữ, cùng hoa thường): bài gọi "request" thì hình không ghi "yêu cầu". Số trên hình khớp từng số trong bài.
- Mũi tên đi đúng chiều chủ ngữ của câu: AI agent đọc site thì mũi tên từ agent sang site.
- Tương phản mạnh; khoảng trắng tối thiểu 40px giữa các khối.
- Cỡ chữ trên khung 1280px: ảnh trong bài nhãn ≥ 30px (template `figure` thu SVG còn khoảng 88% khi cao 620), mô tả phụ ≥ 26px; bìa chữ chính ≥ 64px. Trên điện thoại ảnh chỉ còn khoảng 343px.

## Ảnh bìa: đọc được khi lướt, gợi tò mò (chủ blog chốt 23/12/2026)

- **Bài hướng dẫn nhận ưu đãi: bìa chỉ nêu mục đích chính** (tên việc và con số giá trước, sau), không nhét mẹo, cảnh báo hay sơ đồ bước vào bìa (chủ blog chốt 25/12/2026; được phép lặp tiêu đề; thắng hai yêu cầu “không chép nguyên tiêu đề” và “chi tiết tương phản” bên dưới).

- **Bài hướng dẫn: chữ lớn trên bìa nói thẳng việc chính** (“Cách tích hợp nạp thẻ cào vào website của bạn”, hình là form nạp trong khung trình duyệt), không mở bằng câu hỏi dẫn dắt; chỉ chữ lớn và **một** hình của chủ đề, không danh sách tick, không sơ đồ luồng (bị chê rối) (chủ blog chốt 26/12/2026).
- **Không chép nguyên tiêu đề:** từ khóa của title và một chi tiết tương phản (hai con số lệch nhau, sơ đồ trước và sau, một chi tiết bất ngờ).
- Không lộ đáp án hay mặt trái; không gây hiểu lầm (mục "Tiêu đề" của `blog-writer`).
- Title so sánh hai bên thì bìa đặt hai bên cạnh nhau và tô chỗ khác.
- Có một hình quen thuộc của chủ đề (bài OAuth: màn hình “Đăng nhập bằng …”). Bìa về tối ưu hay so sánh thì có con số trước và sau theo nguồn gốc, vẽ thanh đúng tương quan; không bịa ví dụ hay số.
- Thu còn 320px rộng vẫn đọc được chữ chính và thấy chi tiết tương phản.
- Không đặt `halo`, không tên ngôn ngữ lập trình hay chi tiết kỹ thuật vụn, không domain hay tên site.

- **Không ghi “(ví dụ)”, “minh họa” trên bìa/thumbnail** (chủ blog chốt 24/12/2026, bài RAG: người xem không cần biết). Ghi chú đó nếu cần thì đặt trong thân bài.

- **Thuật ngữ trên thumbnail chỉ lấy đúng từ có trong bài**, loại phổ biến (Embedding, Vector, BM25, Reranking…), không dùng tên lạ như “TF saturation” (chủ blog chốt 24/12/2026).

## Chú thích ảnh

Nói người đọc cần nhìn gì ("Hình 2. Request ghi đi qua cache trước khi xuống DB: nhìn mũi tên cam."), không đặt tên hình kiểu "Hình 1: Kiến trúc X".

## Visual QA (bắt buộc, trước khi chèn ảnh)

Render ra PNG (công cụ Read không mở được AVIF), sửa hết `WARNING` tràn chữ, rồi mở từng PNG:

1. Chữ không bị cắt, không chồng nhau, không bị đường hay mũi tên đi qua.
2. Bố cục không lệch một bên hay trống một góc lớn.
3. Nhãn đúng thuật ngữ và số của bài; dấu tiếng Việt đúng.
4. Bìa: thu thử còn 320px rộng vẫn đọc được: `python -I -c "from PIL import Image; Image.open('x.png').resize((320,180)).save('x-small.png')"`.

Chưa đạt thì sửa, render lại. Đạt rồi mới chạy `to_avif.py`.

## Lỗi đã mắc (đọc trước khi vẽ)

- **25/12/2026, ảnh màn thanh toán:** nút Google Pay hiện hình thẻ đã lưu của chủ blog. Ảnh chụp trang trả tiền phải soi và che thẻ, email, tên tài khoản trước khi chèn.

- **21/12/2026, bìa bài JSONL:** bìa chỉ vẽ ba dòng JSONL, chủ blog chê “chưa nêu rõ JSONL khác JSON”, vì nhìn thoáng qua ai cũng tưởng là JSON thường. Khái niệm trông giống một thứ quen thuộc thì bìa phải đặt hai thứ cạnh nhau và tô đúng chỗ khác (ở đây: `[ ]` và dấu phẩy so với xuống dòng), title/dòng phụ nói thẳng “giống nhưng không phải”.

- **21/12/2026, bài Pay2S:** ảnh chụp màn hình bị chê mờ (chụp toàn khung bằng tiện ích Chrome ra JPEG 1536px rồi nén AVIF). Trang cần đăng nhập (dashboard) không chụp được bằng Playwright, nên dùng `computer` action `zoom` với vùng cần chụp và `save_to_disk: true`: ra PNG theo điểm ảnh thật của máy (1,25 lần), nét hơn nhiều. Cắt bỏ nút chat, banner; lưu AVIF `-q 80`. Trang công khai thì chụp bằng Playwright `deviceScaleFactor: 2`.

- **19/12/2026, ảnh bìa site (`og-default`):** vẽ cùng kiểu vẽ tay với thumbnail bài, bị chê phải khác và xịn hơn. Ảnh bìa site là ảnh thương hiệu: **nền phẳng một màu** (không quầng sáng, không lưới, không gradient: bị chê giống AI), logo thật của site, chữ sans, **không đưa ảnh chủ blog vào** (chủ blog đã yêu cầu bỏ); không dùng sơ đồ hay khung vẽ tay. Đổi ảnh thì đổi tên file và `DEFAULT_OG` trong `frontend/src/config/site.ts`.

- **19/12/2026, bìa bài freelance:** khung chú thích dưới cùng cách ô sơ đồ chỉ 10px, nhìn như dính mép. Mọi khối cách nhau tối thiểu 40px (bìa nên 70px trở lên quanh khung chú thích), chữ trong khung cách viền ít nhất 25px; soi riêng từng khe hở khi xem ảnh.

- **19/12/2026, bài freelance:** đường mốc thời gian chạy xuyên qua vòng số, nhìn như gạch bỏ. Không cho đường kẻ hay mũi tên đi qua chữ, số, icon hoặc vòng tròn: vẽ thành từng đoạn, dừng cách mép khoảng 8px (`circle`/`num` không che được nét phía sau). Cùng bài: ảnh ghi “2 dự án” còn thân bài ghi “1-2 dự án”; sửa chữ trong bài thì rà lại chữ trong ảnh. Mở ảnh ra phải soi từng chỗ hai nét giao nhau.

- **17/12/2026, bài Agent Readiness:** vẽ bìa và sơ đồ bằng script SVG riêng (nền teal, thẻ bo tròn, chữ sans, vòng đo tự chế), bị chê “xấu quá”, phải vẽ lại từ đầu. Nguyên nhân: không đọc lại skill sau khi nó đổi sang kiểu vẽ tay. Cách đúng: mở `SKILL.md` bản hiện tại, viết `draw.js` dùng `rd.js` và chạy `scripts/sketch/build.py`; ảnh chụp màn hình của chủ blog giữ nguyên.
- Bìa bám mẫu bài TLS: tiêu đề chữ viết tay lớn bên trái (từ khóa vàng, gạch chân `arrow` cong), hai hộp bên phải nối bằng mũi tên, khung chú thích viền vàng ở dưới; không thẻ kết quả giả lập, không số khổng lồ.

## Định dạng ảnh (từ 17/12/2026): AVIF

AVIF nhỏ hơn PNG khoảng 3-4 lần với ảnh vẽ phẳng (đo trên 59 ảnh của blog: 3,5 MB còn 1,0 MB; bài TLS: 946 KB còn 225 KB), trình duyệt hiện đại đều đọc được.

- **Ảnh trong bài và thumbnail trên web: `.avif`.** Dựng PNG (đừng render thẳng `.avif`, không xem được), qua "Visual QA", rồi `python -I scripts/to_avif.py media/<slug>` (mặc định chất lượng 60): bìa (tên file có `cover` hoặc `bia`) giữ PNG cạnh AVIF; PNG/JPG khác chuyển sang `_workspace/qa/<slug>/` (gitignored, không vào bản publish) để gửi reviewer. `--keep` giữ nguyên mọi bản gốc.
- **Bìa giữ thêm một bản PNG cùng tên** (`xxx-cover.png` cạnh `xxx-cover.avif`) vì Facebook, Zalo, X, LinkedIn và Telegram đọc AVIF không ổn định hoặc không đọc được; frontend tự đổi `.avif` thành `.png` cho `og:image` và JSON-LD (`shareImage` trong `frontend/src/lib/seo.ts`). Thiếu bản PNG thì ảnh chia sẻ bị vỡ, nên tên file bìa phải có `cover` hoặc `bia`. Ảnh trong thân bài không cần PNG.
- DB (`thumbnail`, `content_md`) ghi đường dẫn `.avif`. Không đổi tên file khi sửa ảnh thì người đọc cũ vẫn thấy ảnh cũ đến 30 ngày (cache trình duyệt); đổi tên khi sửa ảnh đã đăng nếu cần thấy ngay.
- Đã gặp: JPG xám mang hồ sơ màu xám thì AVIF lưu ra Chrome **không giải mã được** (ảnh trống, không báo lỗi). `to_avif.py` đã bỏ hồ sơ ICC; nếu tự dùng Pillow thì thêm `icc_profile=None`.
- Sau khi chuyển, **cho Chrome giải mã thử** (`new Image().decode()` hoặc mở trang bài và đếm `naturalWidth > 0`); Pillow đọc được không có nghĩa là Chrome đọc được.
- **Xem trên điện thoại (đo 17/12/2026):** ảnh rộng 1280px hiển thị khoảng 343px trên màn 390px (thu 0,27 lần), chữ 26px chỉ còn khoảng 7px. Người đọc phải bấm vào ảnh để phóng to. Vì vậy: ảnh nào nhiều chữ (bảng, sơ đồ tuần tự) thì giảm số chữ, rút nhãn còn 1-3 từ và đưa phần giải thích xuống chú thích Markdown; ảnh quan trọng dùng chữ 34-40px thay vì 26px; bìa phải đọc được ở chiều rộng 320px.
- **Chế độ tối:** ảnh vẽ nền trắng hiện thành khung trắng giữa trang tối. Chấp nhận vì không làm bản nền tối riêng; frontend đã làm ảnh trong bài tối nhẹ (`.dark .article img` trong `globals.css`). Không vẽ chữ trắng hay nền trong suốt vì sẽ mất chữ ở chế độ sáng.

**Vẽ lại ảnh đã cho chủ blog xem (kể cả mới ở local) thì đổi tên file** (`-v2`, `-v3`), cập nhật `content_md` và `thumbnail`: giữ tên cũ thì trình duyệt và `/_next/image` vẫn trả ảnh cũ (chủ blog gặp 24/12/2026).

## Sơ đồ cách cũ, cách mới là sơ đồ luồng (chủ blog chốt 20/12/2026)

Hộp ghi chung chung bị chê “ghi không hiểu”, bảng theo thời gian hai cột bị chê “mất nhiều thời gian mới hiểu”. Đúng kiểu: **flow đi từ trên xuống**, mỗi ô một việc bằng lời thường, có nhánh Có/Không; cách cũ có ô cam ghi **“KẼ HỞ”** đúng chỗ lỗi và người thứ hai mũi tên chen vào; kết quả ở ô cuối. Cách mới là hình riêng cùng kiểu, ô kẽ hở biến mất. Không dùng bảng cho thứ tự thao tác.

## Sơ đồ luồng: chữ rõ, có chú thích dễ hiểu (chủ blog chốt 25/12/2026)

Mọi sơ đồ luồng (flow, sơ đồ tuần tự):

- **Chữ ghi rõ ràng:** mỗi ô, mỗi mũi tên nói ai làm gì bằng lời thường ("SePay gửi thông báo cho server"), không chỉ tên kỹ thuật hay viết tắt; tên trường, mã chỉ đi kèm nghĩa. Cỡ chữ theo mục "Rõ trong 3 giây".
- **Có chú thích dễ hiểu:** đánh số bước trên hình; chú thích "Hình n." dưới ảnh giải nghĩa từng số bằng lời cho người mới, kèm ý nghĩa của màu nhấn hoặc nét đứt nếu dùng. Người chỉ xem hình và chú thích phải kể lại được luồng.

## Quy tắc nội dung

0. **Chủ thể bìa là chủ thể của title** (kiểm trước khi vẽ), không phải một kết luận con trong bài. Ví dụ sai: bài "UUID là gì? Khác nhau giữa các version" mà bìa chỉ vẽ "v4 hay v7?"; đúng: chuỗi UUID tô ô version, các version đặt cạnh nhau.
1. **Title trên ảnh ngắn:** tối đa 6 từ, giữ nguyên từ khóa chủ đề của title bài ("UUID là gì?", "Consistent hashing", "Nhốt AI agent: Container hay microVM?"). Có thể rút gọn vế phụ, không đổi chủ đề.
2. **Dòng phụ:** một dòng, 5-9 từ, nêu hệ quả hoặc phạm vi ("Cấu trúc và khác nhau giữa các version v1 đến v8").
3. **Một hình ẩn dụ duy nhất** cho ý chính: vòng tròn hash ring, chồng layer có mũi tên quay vòng, hai hộp "dùng chung kernel" vs "mỗi hộp một kernel", chuỗi ký tự có ô được tô. Nếu mô tả ý cần hai câu thì chọn lại ý.
4. **Nhãn trực tiếp** trên hình thay cho chú giải; tối đa 5 nhãn trên bìa, mỗi nhãn 1-3 từ.
5. **Chỉ một màu nhấn, một ý nghĩa.** Thấy hai thứ cùng màu nhấn mà không cùng một ý nghĩa thì bỏ một. Từ khóa tô bút dạ chọn đúng một từ (tên khái niệm chính).
6. **Chừa lề 64px (bìa); bóng cứng 12px cũng phải nằm trong khung.** Không để chữ hoặc nét chạm mép. Mọi nhãn SVG phải nằm trong `viewBox` (nhãn dài dùng `text-anchor` và chừa x dư). Phông Be Vietnam Pro rộng hơn Segoe UI, ước lượng ~0,6em mỗi ký tự khi canh chỗ.
7. **Không** dùng: ảnh stock, mặt người, robot 3D, gradient tím-xanh, chữ tiếng Anh thay cho tiếng Việt ở title, chữ nhỏ hơn mức ở "Rõ trong 3 giây", logo thương hiệu khi giấy phép chưa rõ (Google cấm chữ G đơn sắc ngoài nút chính thức, Simple Icons vẫn giữ nhãn hiệu): dùng ô chữ cái thay thế.
8. **Ảnh trong bài (figure):** một ảnh một ý; phóng nội dung sát khung bằng `viewBox` chặt. Chọn dạng theo nội dung: cấu trúc → sơ đồ có nhãn; so sánh → các thanh cùng thang đo; luồng → mũi tên đánh số; kết quả đo → biểu đồ thanh có số ghi trên thanh. Số trên ảnh phải khớp từng số trong bài (nên sinh SVG bằng code từ chính dữ liệu đo, không gõ tay).

## Cách tạo ảnh

### Đường A: vẽ tay bằng `draw.js` (mặc định)

Viết `draw.js` theo mục "Phong cách vẽ tay", chạy `build.py`, rồi qua "Visual QA".

### Đường B: mô hình tạo ảnh AI (Gemini/Nano Banana, GPT image...)

Dùng khi cần hình phức tạp hơn SVG tay. Chữ Việt có dấu hay sai: **sinh ảnh không chữ rồi ghép chữ bằng đường A**, hoặc kiểm tra từng dấu sau khi sinh. Mẫu prompt (điền chỗ trong ngoặc):

```
Clean hand-drawn whiteboard illustration, 16:9, 1280x720. White background (#ffffff). Navy (#1e2a5a) hand-drawn line art, uniform 3px strokes, rounded boxes.
ONE accent color only: orange (#c2410c), used only for [THỨ CẦN NHẤN].
Subject: [MỘT HÌNH ẨN DỤ, ví dụ "a ring with 4 nodes and a 5th node being added"].
Layout: diagram centered with generous margins, empty space at top-left for a title.
Labels (Vietnamese, exact text, with diacritics): "[NHÃN 1]", "[NHÃN 2]".
No people, no 3D, no gradients, no shadows, no stock-photo look, no extra text.
```

### Đường C: biểu đồ từ số liệu thật

Sinh SVG bằng code từ dữ liệu đo rồi render bằng template `figure`: `spec.json` là `{"template":"figure","theme":"sci","height":720,"fields":{"ART_SVG":"<svg ...>"}}`, chạy `python -I scripts/render.py spec.json out.png` (cần Chrome hoặc Edge; đặt `CHROME_PATH` nếu cài chỗ lạ). Số trên hình phải khớp số trong bài.

## Checklist

- [ ] Đã viết dòng "title nói về ___ / bìa cho thấy ___"; bìa không chép nguyên title, có từ khóa và một chi tiết tương phản (trừ bài nhận ưu đãi: chỉ nêu mục đích chính); title so sánh thì có đủ hai bên.
- [ ] Kích thước đúng (bìa 1280x720, ảnh trong bài 1280xH).
- [ ] Chữ trên bìa: title tối đa 6 từ, dòng phụ tối đa 9 từ, đúng dấu.
- [ ] Một ý, một màu nhấn; nhãn đúng cỡ, đúng thuật ngữ và số của bài.
- [ ] Đã qua "Visual QA" trên PNG: không còn cảnh báo tràn chữ, không chữ bị cắt, chồng hay bị nét xuyên qua.
- [ ] Alt text = title bài (bìa) hoặc mô tả ngắn (ảnh trong bài); chú thích nói cần nhìn gì; `og:image` trỏ tới file bìa.
- [ ] Sơ đồ tuần tự: phản hồi nét đứt, mô tả nằm trên mũi tên của nó, màu nhấn không quá 2 phần tử, không có chữ bị khung hoặc mũi tên đè.
- [ ] Không ba hình liên tiếp cùng một khuôn; mỗi hình thêm tối đa một hai thành phần (icon, chú thích bên lề).
