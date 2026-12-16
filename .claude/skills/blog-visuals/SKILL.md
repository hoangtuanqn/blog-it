---
name: blog-visuals
description: Use when creating a cover image (ảnh bìa, thumbnail, og:image) or an in-article illustration, diagram or chart for a Vietnamese tech blog post - 1280px wide, academic white "sci" theme for figures and teal "ocean" theme for covers and homepage thumbnails (older cream "paper" theme still available), Vietnamese labels - including prompts for AI image models and rendering from HTML/SVG templates. Kích hoạt cả khi người dùng nói làm thumbnail, tạo ảnh bìa, vẽ ảnh minh họa, vẽ sơ đồ cho bài.
---

# Blog Visuals (bìa và ảnh minh họa)

## Overview

Mỗi ảnh **kể một ý bằng một hình**: nền giấy kem, mực navy, đúng một màu nhấn cam, chữ Việt rõ, sơ đồ phẳng đặt trong thẻ có bóng cứng. Người xem lướt feed phải hiểu bài nói về cái gì trong 2 giây. Dùng cùng skill `blog-writer` (title và ý chính của ảnh lấy từ bài).

Có 3 kiểu: **explainer** (bìa dạng "poster"), **news** (bìa dạng "split"), **figure** (ảnh trong bài). Bìa 1280x720 (16:9) cũng là `og:image`, alt text = title bài.

## Chọn kiểu

| Kiểu | Dùng cho | Bố cục |
|---|---|---|
| **explainer** (poster) | "X là gì", system design, so sánh, bảo mật | **Sơ đồ ở trên**, nằm trong thẻ bo góc viền navy 3px có bóng cứng lệch 12px. Nhãn dán cam (mono, viết hoa, xoay -2,5°) đè lên góc trái thẻ. **Title ở dưới thẻ**, một từ khóa trong title được tô nền như bút dạ quang (`HL`). Dòng phụ xám tím bên dưới, icon nhỏ cam góc phải (tùy chọn) |
| **news** (split) | Tin ra mắt, tính năng, model, chính sách | Chia đôi: bên trái nhãn dán cam, title sans 78px có từ khóa tô nền, dòng phụ; bên phải minh họa trong thẻ có bóng cứng. "Nguồn: ..." chữ mono góc dưới trái |
| **figure** | Ảnh minh họa **trong** bài | Không title, nền kem, chỉ sơ đồ/biểu đồ có nhãn; rộng 1280, cao tùy nội dung (`"height"` trong spec, mặc định 720). Chú thích viết ở Markdown, không vẽ vào ảnh |

**Nét nhận diện của bộ này (giữ để ảnh nhất quán):** thẻ bóng cứng, nhãn dán xoay nhẹ, từ khóa tô bút dạ, sơ đồ ở trên title. **Tránh:** hai vạch kẻ đôi trên/dưới, title chữ serif, đường kẻ dọc chia cột, title nằm trên cùng rồi sơ đồ phía dưới (bố cục quen thuộc của nhiều blog khác).

## Thông số thiết kế (cố định)

| Mục | Giá trị |
|---|---|
| Kích thước | bìa 1280x720, figure 1280xH, PNG (xuất WebP khi đăng web nếu cần) |
| Theme | Chọn bằng `"theme"` trong spec: `paper` (mặc định), `dark`, `light`. Bảng màu nằm trong `scripts/render.py` (`THEMES`); template và code vẽ SVG đều lấy từ đó, không gõ mã màu tay |
| Nền paper | kem `#f6efe4`, phẳng, không gradient, không họa tiết; thẻ `#fffaf2`; ô trung tính `#ddd3c1` |
| Mực | navy `#1f2a5c` cho chữ và viền; chữ phụ `#5c6285` |
| Màu nhấn | **một** màu: cam `#d2602f` (chữ trên mảng cam dùng trắng). Dùng cho đúng thứ cần chú ý (version, trường thời gian, node mới, cột "tốt hơn") và cho nhãn dán, tô bút dạ (cam 28%) |
| Theme phụ | `dark` (nền `#0b0f0d`, nhấn xanh `#4ade80`), `light` (nền `#f4fbf6`, nhấn xanh `#15803d`) cho nơi cần nền tối/sáng, dùng cùng template |
| Chữ | Be Vietnam Pro (dấu Việt đẹp); số, hex, code, nhãn dán dùng JetBrains Mono. Fallback Segoe UI / Consolas. Title 64-78px đậm 800; dòng phụ 28-30px; nhãn sơ đồ tối thiểu 20px (bìa) / 22px (figure) |
| Nét | viền 3px, bo góc 8-14px (thẻ lớn 24px), bóng cứng chỉ dùng cho thẻ lớn, không bóng mờ, không texture |

`render.py` tải phông từ Google Fonts; máy offline thì tự rơi về Segoe UI, ảnh vẫn đúng nhưng chữ hơi khác độ rộng, nên kiểm tra tràn nhãn.

## Phong cách hiện hành (ưu tiên hơn `paper` khi tác giả không nói khác)

Tác giả đã chọn hướng "học thuật, minh bạch, không giống ảnh AI". Áp dụng cho ảnh bìa và ảnh trong bài:

- **Ảnh trong bài: theme `sci`** (nền trắng `#ffffff`, mực `#1b1b1b`, nhấn cam đậm `#c2410c`, ô xám `#e6e6e6`). Nét mảnh 1,4-1,8px, **góc vuông**, không bóng, không thẻ bo tròn, không nhãn dán. Dạng ảnh: bảng có hàng tiêu đề, sơ đồ bit/byte kiểu RFC (có chỉ số byte, ngoặc nhóm), biểu đồ có **trục, vạch chia, đơn vị**; biểu đồ đo hiển thị cả từng lần chạy (chấm) lẫn trung bình (thanh) kèm điều kiện đo (n, môi trường). Sơ đồ minh họa cơ chế thì KHÔNG ghi "minh họa, không phải số đo" hay chú thích tương tự, cả trong ảnh lẫn chú thích Markdown: người đọc không cần biết. Chỉ biểu đồ có số thật mới ghi điều kiện đo (n, môi trường).
- **Chú thích đánh số "Hình n."** trong Markdown; ảnh dựa trên chuẩn thì dẫn mục trong chú thích ("RFC 9562, mục 5.1"). Vẫn không ghi "Nguồn ảnh" cho ảnh tự vẽ.
- **Ảnh bìa và thumbnail: theme `ocean`** (nền xanh teal `#0e4a5c` có vệt sáng xanh ngọc góc phải trên, chữ `#f2fbfa`, nhấn vàng hổ phách `#fbbf24`), vẫn dùng template `figure` 1280x720 với `"theme":"ocean"`. **Không đưa domain/tên site lên ảnh.** Bìa bài: tiêu đề chữ lớn trên trái + một sơ đồ thật của chủ đề (ví dụ 16 byte của một UUID thật), chữ nhãn nhỏ bên dưới.
- **Thumbnail trang chủ (hàng loạt):** bố cục 2 cột, trái là tiêu đề + dòng mô tả (lấy từ excerpt), cột phải là hình line-art theo chuyên mục, vạch dọc mờ ở giữa. Site đã phủ chip chuyên mục ở góc trái trên nên **không vẽ nhãn chuyên mục** và chừa 110px phía trên. Ví dụ chạy được: `data/make_home_covers.py` của dự án blog (tạo `assets/home/*.png` và `index-preview.html`, không sửa `index.html`).
- Khi viết `render.py` theme mới: `glow` chỉ được là **một** lớp gradient (CSS `background: màu lớp1, lớp2` sai cú pháp khi màu đứng trước nhiều lớp).

## Quy tắc nội dung

0. **Bìa phải phủ hết phạm vi title bài (kiểm trước khi vẽ).** Viết ra: "title bài nói về ___; người xem nhìn bìa phải thấy ngay ___". Chủ thể của bìa là chủ thể của title, không phải một kết luận con trong bài. Ví dụ sai: bài "UUID là gì? Khác nhau giữa các version" mà bìa chỉ vẽ "v4 hay v7?". Ví dụ đúng: bìa vẽ chính chuỗi UUID có tô ô version, kèm hàng các version v1 đến v8. Nếu title có hai vế (khái niệm + so sánh), bìa phải có cả hai.
1. **Title trên ảnh ngắn:** tối đa 6 từ, giữ nguyên từ khóa chủ đề của title bài ("UUID là gì?", "Consistent hashing", "Nhốt AI agent: Container hay microVM?"). Có thể rút gọn vế phụ, không đổi chủ đề.
2. **Dòng phụ:** một dòng, 5-9 từ, nêu hệ quả hoặc phạm vi ("Cấu trúc và khác nhau giữa các version v1 đến v8").
3. **Một hình ẩn dụ duy nhất** cho ý chính: vòng tròn hash ring, chồng layer có mũi tên quay vòng, hai hộp "dùng chung kernel" vs "mỗi hộp một kernel", chuỗi ký tự có ô được tô. Nếu mô tả ý cần hai câu thì chọn lại ý.
4. **Nhãn trực tiếp** trên hình thay cho chú giải; tối đa 5 nhãn trên bìa, mỗi nhãn 1-3 từ.
5. **Chỉ một màu nhấn, một ý nghĩa.** Thấy hai thứ cùng màu nhấn mà không cùng một ý nghĩa thì bỏ một. Từ khóa tô bút dạ chọn đúng một từ (tên khái niệm chính).
6. **Chừa lề 64px (bìa); bóng cứng 12px cũng phải nằm trong khung.** Không để chữ hoặc nét chạm mép. Mọi nhãn SVG phải nằm trong `viewBox` (nhãn dài dùng `text-anchor` và chừa x dư). Phông Be Vietnam Pro rộng hơn Segoe UI, ước lượng ~0,6em mỗi ký tự khi canh chỗ.
7. **Không** dùng: ảnh stock, mặt người, robot 3D, gradient tím-xanh, chữ tiếng Anh thay cho tiếng Việt ở title, chữ nhỏ hơn 22px, logo hãng giả mạo (chỉ dùng logo nếu có file chính thức; nếu không, dùng ô chữ cái).
8. **Ảnh trong bài (figure):** một ảnh một ý, chữ nhãn tối thiểu 22px (ảnh bị thu còn ~740px rộng trong bài, nên phóng nội dung sát khung bằng `viewBox` chặt). Chọn dạng theo nội dung: cấu trúc → sơ đồ có nhãn; so sánh → các thanh cùng thang đo; luồng → mũi tên đánh số; kết quả đo → biểu đồ thanh có số ghi trên thanh. Số trên ảnh phải khớp từng số trong bài (nên sinh SVG bằng code từ chính dữ liệu đo, không gõ tay).

## Cách tạo ảnh

### Đường A: render từ template (mặc định, chữ Việt luôn đúng)

1. Chọn kiểu và vẽ `ART_SVG` (viewBox vừa khít nội dung, màu theo bảng trên).
2. Ghi `spec.json`:
   ```json
   {"template":"explainer","height":720,"theme":"paper",
    "fields":{"TAG":"Backend","TITLE":"UUID là gì?","HL":"UUID","SUBTITLE":"Cấu trúc và khác nhau giữa các version v1 đến v8",
              "CORNER_SVG":"","ART_SVG":"<svg ...>...</svg>"}}
   ```
   `HL` là cụm từ trong `TITLE` cần tô nền (bỏ trống nếu không muốn). Với `news`: thêm `"SOURCE":"Nguồn: Anthropic"`; `TAG` là chip như "TIN AI". Với `figure`: chỉ cần `ART_SVG` và `height`.
3. Render: `python -I scripts/render.py spec.json out.png` (chạy từ thư mục skill này). Cần Chrome hoặc Edge; đặt `CHROME_PATH` nếu cài chỗ lạ.
4. **Mở ảnh ra xem** bằng Read: kiểm tra chữ không bị cắt hoặc chồng, một màu nhấn, hình đọc được khi thu nhỏ còn 320px rộng.

### Đường B: mô hình tạo ảnh AI (Gemini/Nano Banana, GPT image...)

Dùng khi cần hình phức tạp hơn SVG tay. Chữ Việt có dấu hay sai: **sinh ảnh không chữ rồi ghép chữ bằng đường A**, hoặc kiểm tra từng dấu sau khi sinh. Mẫu prompt (điền chỗ trong ngoặc):

```
Clean flat technical illustration, 16:9, 1280x720. Warm cream paper background (#f6efe4). Navy (#1f2a5c) line art, uniform 3px strokes, rounded corners,
the diagram inside a rounded card with a hard offset navy shadow. ONE accent color only: orange (#d2602f), used only for [THỨ CẦN NHẤN].
Subject: [MỘT HÌNH ẨN DỤ, ví dụ "a ring with 4 nodes and a 5th node being added"].
Layout: diagram centered with generous margins, empty space at top-left for a title.
Labels (Vietnamese, exact text, with diacritics): "[NHÃN 1]", "[NHÃN 2]".
Rounded cards, no people, no 3D, no gradients, no shadows, no stock-photo look, no extra text.
```

### Đường C: ảnh trong bài từ số liệu thật
Biểu đồ, bảng kết quả demo: sinh SVG bằng code từ dữ liệu đo rồi render bằng đường A (kiểu `figure`). Số trên hình phải khớp số trong bài.

## Checklist

- [ ] Đã viết dòng "title nói về ___ / bìa cho thấy ___" và hai vế khớp nhau (cả vế khái niệm lẫn vế so sánh nếu title có).
- [ ] Kích thước đúng (bìa 1280x720, figure 1280xH); đã mở ảnh xem bằng mắt.
- [ ] Title có dấu đúng, ≤ 6 từ; dòng phụ ≤ 9 từ.
- [ ] Một hình ẩn dụ, một màu nhấn, nhãn ≥ 22px.
- [ ] Không chữ/nét chạm mép; không nhãn bị cắt hoặc chồng nhau.
- [ ] Đọc được khi thu nhỏ còn 320px rộng.
- [ ] Alt text = title bài (bìa) hoặc mô tả ngắn nội dung (figure); `og:image` trỏ tới file bìa.
