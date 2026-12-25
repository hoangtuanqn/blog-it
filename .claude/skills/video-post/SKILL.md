---
name: video-post
description: Viết mô tả đăng video TikTok, tiêu đề và mô tả YouTube, bình luận ghim, hashtag, và chuẩn bị ảnh bìa (TikTok 9:16, YouTube 16:9) cho video làm từ một bài blog tuanitz.com, rồi lưu vào tab TikTok/YouTube trong /admin/posts. CHỈ dùng khi chủ blog nói rõ về đăng TikTok, YouTube, Shorts hoặc video (mô tả video, hashtag, caption, bình luận ghim, thumbnail 9:16, ảnh bìa dọc, quy tắc nền tảng). Không dùng khi chỉ viết hay đăng bài blog.
---

# Video post (TikTok, YouTube)

Chủ blog tự làm video bằng công cụ khác từ bài blog, rồi đăng TikTok, Facebook cá nhân, YouTube. Skill này lo **chữ và ảnh bìa**, không dựng video.

**YouTube của chủ là video ngang bình thường, không phải Shorts** (chốt 25/12/2026): ảnh bìa 16:9, chỉ viết theo luật Shorts khi chủ nói đăng Shorts.

**Chỉ làm khi chủ nói rõ** (chủ blog chốt 25/12/2026): nhiều bài không có video. Viết, đăng bài blog xong thì không tự tạo, không tự đề nghị. Bản Facebook cá nhân theo `fb-writer`.

## Đầu vào

Bài blog nguồn (slug). Có video hay lời thoại thì viết theo **video**: không hứa điều video không nói. Không có thì viết theo bài và báo một dòng là chưa thấy video.

## Luôn có

- **Hai hashtag thương hiệu `#tuanitz #mstsoftware`** trong mô tả TikTok và YouTube (chủ blog chốt 25/12/2026), đặt **sau** hashtag chủ đề. Admin chặn lưu nếu thiếu.
- Đủ bốn thứ cho mỗi nền tảng: mô tả, hashtag, **bình luận ghim**, **ảnh bìa** (YouTube thêm tiêu đề).

## Giới hạn (tra ngày 25/12/2026)

| | TikTok | YouTube |
|---|---|---|
| Tiêu đề | không có ô riêng | 100 ký tự, không dùng `<` `>` |
| Mô tả | 2.200 ký tự (tài liệu API) | 5.000 ký tự |
| Hashtag | 5 (app báo khi thêm cái thứ 6; theo báo chí, không có thông báo chính thức) | 3 cái hiện cạnh tiêu đề; quá 60 bị bỏ hết |
| Link bấm được | chưa xác minh, coi như không | video dài: có nếu kênh bật tính năng nâng cao (Shorts: không) |
| Ảnh bìa | 9:16 | **16:9** |

Nền tảng đổi quy định thì sửa bảng này, `SOCIAL_LIMITS` (frontend) và `FB_POST` (backend). Trước khi trả lời câu hỏi về quy tắc mà bảng này đã cũ quá 6 tháng thì tra lại.

## Quy tắc nền tảng (phải theo)

**Cả hai**

- Tiêu đề, bìa, mô tả chỉ hứa điều video có. Hashtag và từ khóa lạc đề, nhồi nhét bị coi là spam, có thể bị gỡ.
- Không đổi quà lấy tương tác, không "like + follow để nhận code", không bình luận lặp hàng loạt.
- Không watermark, clip, nhạc của người khác.
- Video làm hàng loạt theo một khuôn, chữ chạy trên slide, ít giá trị thêm thì **YouTube không cho kiếm tiền** và TikTok không đẩy nội dung dùng lại. Nhắc chủ: mỗi video có ví dụ, demo hay nhận xét riêng, bố cục đổi giữa các video.

**Khai báo AI (nhắc chủ mỗi lần giao bài)**

- TikTok: bật nhãn AI nếu có cảnh, người hay giọng **trông như thật** do AI làm (kể cả giọng AI đọc). Không dùng AI thì không bật. Sơ đồ, hoạt hình: chỉ khuyến khích.
- YouTube: bật "Altered or synthetic content" khi nội dung trông như thật mà không có thật. Sơ đồ, hoạt hình, AI viết kịch bản hay thumbnail, clone giọng của chính mình: không cần.
- Việt Nam có Luật AI (hiệu lực 1/3/2026) yêu cầu gắn nhãn nội dung AI mô phỏng người thật hay sự kiện thật (mới đọc qua nguồn bên thứ ba).

**Thương hiệu**

- Video **giới thiệu dịch vụ, sản phẩm của mình** (MST Software): TikTok phải bật "Công bố nội dung thương mại → Thương hiệu của bạn", nhạc chỉ lấy từ Commercial Music Library. Video kiến thức chỉ gắn hashtag thương hiệu thì quy định không nói rõ.

**Khác:** YouTube chọn "Not made for kids". Nghị định 147/2024: tài khoản phải xác thực số điện thoại mới đăng được.

## Từ khóa

Một từ khóa chính người ta gõ thật: `python -I -X utf8 .claude/skills/blog-writer/scripts/suggest.py "<từ khóa> "` (chạy từ gốc repo). Đây là gợi ý của Google, không phải của TikTok hay YouTube, nên không gọi là "đang hot". TikTok có công cụ Creator Search Insights trong app: chủ xem được thì lấy theo đó.

## TikTok

**Mô tả** 150-400 ký tự:

1. **Dòng đầu** dưới 80 ký tự: từ khóa chính và chỗ gây tò mò, không lộ hết đáp án.
2. 1-2 câu nói xem xong được gì.
3. Một câu hỏi mời bình luận, hỏi chuyện của người xem.
4. **Không dẫn đi nơi khác** (“link ở trang cá nhân”, “đọc bài đầy đủ”): video đã có đủ nội dung, và không được giả định hồ sơ có link (chủ blog chê 25/12/2026). Áp cho cả bình luận ghim TikTok.
5. Hashtag: **đúng 5**, gồm 3 chủ đề (1 rộng như `#laptrinh`, 2 sát bài) rồi `#tuanitz #mstsoftware`. Không `#fyp`, `#xuhuong`. Viết liền, không dấu.

**Bình luận ghim** (1-3 câu, không hashtag, **không link**: TikTok xếp bình luận chứa link hay quảng bá lạc đề vào spam): thêm một điều có ích video chưa nói (mẹo, ngoại lệ, mẫu câu) rồi hỏi người xem. Không lặp mô tả, không xin follow. Ghim: nhấn giữ bình luận của mình, chọn Ghim.

### Điều khoản, chính sách cần nhớ (đọc trang chính thức ngày 25/12/2026)

**Chữ (mô tả, bình luận, hashtag, chữ trên video)**

- Không link, không “xem thêm ở…”, không xin like, follow kiểu thao túng (“follow để nhận code”): video kiểu đó không được lên FYF.
- Không nhồi từ khóa, hashtag lạc đề; không giấu chữ ngoài khung hình (bị coi là spam).

**Nội dung video (nhắc chủ khi bài chạm tới)**

- **Tiền, báo giá, freelance:** cấm làm giàu nhanh và lừa đảo việc làm. Không hứa “nhận web kiếm X triệu dễ dàng”.
- **Bảo mật:** cấm dạy cách lừa đảo, cấm chia sẻ dữ liệu bị hack theo cách gây hại. Làm theo góc phòng chống.
- **Quay màn hình:** che API key, email, số điện thoại, hóa đơn khách.
- **Không nội dung dùng lại** mà không thêm gì mới; không thông tin sai.
- **Nhạc:** lúc đăng phải xác nhận có quyền dùng; dùng nhạc trong TikTok.
- **Mời thuê MST Software** hay bán sản phẩm của mình: bật công bố thương mại. Nhận tiền của bên khác để quảng bá thì theo Branded Content Policy (đọc lại trước khi nhận).

**Tài khoản**

- Vi phạm nhiều có thể mất FYF cả tài khoản hoặc bị khóa; không lập tài khoản khác để né.
- Cấm công cụ tự động tăng tương tác.
- Đăng lên là cấp cho TikTok giấy phép miễn phí, không thu hồi, gồm cả huấn luyện AI (vẫn được đăng nơi khác).
- Điều khoản dịch vụ mới có hiệu lực **14/1/2027** (ngoài Mỹ, châu Âu, Ấn Độ): sau ngày đó tra lại mục này.
- Kiếm tiền: từ 18 tuổi. Link ở hồ sơ: tài khoản nhỏ có thể chưa có (khoảng 1.000 follower, theo nguồn bên thứ ba).

Nguồn thêm: [Tài khoản và tính năng](https://www.tiktok.com/safety/en/policies-and-engagement/accounts-features) · [Quyền riêng tư](https://www.tiktok.com/safety/en/policies-and-engagement/privacy-security) · [Thương mại](https://www.tiktok.com/safety/en/policies-and-engagement/regulated-commercial-activities) · [Điều khoản dịch vụ](https://www.tiktok.com/legal/page/row/terms-of-service/en) · [Xác nhận dùng nhạc](https://www.tiktok.com/legal/page/global/music-usage-confirmation/en)

## YouTube

**Tiêu đề dài và rõ, 70-100 ký tự** (chủ blog chốt 25/12/2026). YouTube của chủ **chủ yếu được tìm thấy qua tìm kiếm** (khác TikTok sống nhờ đề xuất):

- **Khung chủ blog đã chọn (25/12/2026):** `<Đối tượng> <Việc> Thế Nào? Cách <cụm người ta gõ tìm> | Tuấn Ori IT`. Ví dụ: `Freelance Lập Trình Báo Giá Thế Nào? Cách Báo Giá Website, Phần Mềm Cho Khách | Tuấn Ori IT`. Phương án 1 trong 3 theo đúng khung này.
- Viết hoa chữ đầu mỗi từ như các video nhiều lượt xem; không viết HOA cả câu, không emoji, không chữ rỗng (“bí quyết”, “khôn ngoan”).
- Từ khóa nằm ở đầu vì màn hình nhỏ cắt đuôi. Không giật tít kiểu TikTok (“Mất 800 nghìn chỉ vì…” đã bị chê).
- Đưa chủ 3 phương án, chọn sẵn một. Muốn xem lại cách người ta đặt thì chạy `yt_research.py` (25/12/2026: 58 video trên 50.000 lượt xem ở mảng lập trình, freelance, tự học có tiêu đề trung vị 67 ký tự, một phần tư dài từ 83).

**Câu đầu mô tả** cũng mở bằng từ khóa đó và nói video giải quyết gì; lời chào (nếu có) đứng sau.

**Mô tả** (video chia sẻ kiến thức, kiểu kể chuyện; chủ blog đưa mẫu và yêu cầu chi tiết 25/12/2026), 1.500-2.500 ký tự: kể tình huống đủ cảnh, điều gì hỏng và hỏng ra sao, rồi mục “Bạn sẽ xem được:” 4-6 gạch đầu dòng (câu hỏi video giải đáp, không lộ đáp án). Theo thứ tự:

```
<Từ khóa + video giải quyết gì, một câu>

<Lời chào ngắn của kênh, một câu>

<Nỗi đau người xem đã gặp, 2-3 câu, có từ khóa chính ngay câu đầu đoạn>
<1-2 câu hỏi họ đang tự hỏi>

<Điều mình rút ra, chưa lộ hết đáp án, 2-3 câu>
<Lời mời: “Trong video này, mình cùng bạn làm rõ…”>

00:00 Vào bài
mm:ss <tên đoạn>
mm:ss Kết

Bài viết đầy đủ: https://tuanitz.com/<slug>

<khối liên hệ: chép nguyên _workspace/video/youtube-footer.txt>

#chude1 #chude2 #chude3 ... #tuanitz #mstsoftware
```

- **Hai dòng đầu** là phần hiện ra khi chưa bấm “thêm” và trong tìm kiếm: từ khóa nằm ở đó, không để lời chào chiếm chỗ.
- **Chương:** chỉ ghi khi có mốc thật từ video (chủ đưa video hay lời thoại): mốc đầu `00:00`, ít nhất 3 chương, mỗi chương từ 10 giây. Không có thì bỏ cả khối và nhắc chủ gửi mốc. Không đoán.
- **Khối liên hệ** nằm ngoài git vì có thông tin cá nhân. Khối này không có fanpage (chủ bỏ 25/12/2026). Thiếu file thì hỏi chủ, không tự chế số điện thoại, email, link đăng ký, hội viên.
- **Hashtag:** 5-10 cái đúng nội dung, 3 cái chủ đề quan trọng nhất đứng đầu (được hiện cạnh tiêu đề), cuối là hai thương hiệu. Không chép dãy 20-30 hashtag chung chung (`#GameAccount`, `#SellAccount`… trong video học thuật): lạc đề bị coi là spam.
- Không kể số liệu, trải nghiệm không có trong bài hay video. Mỗi video một mô tả riêng.
- Chỉ khi đăng Shorts: link không bấm được, ghi “link ở trang kênh”.

### Tìm từ khóa và xem video cùng đề tài

`python -I -X utf8 .claude/skills/video-post/scripts/yt_research.py "<từ khóa>" 5`: in gợi ý khi gõ trên YouTube và tiêu đề, lượt xem, độ dài, mô tả của 5 video đứng đầu.

1. Thử 3-4 cách gọi **ngắn** (cụm dài thường không có gợi ý). Chọn cụm có gợi ý hoặc có video nhiều lượt xem đúng ý bài.
2. Bỏ cụm lạc nghĩa: “báo giá” ra giá sầu riêng, xe máy; “báo giá phần mềm” ra phần mềm lập báo giá. Cần thêm đối tượng: “freelance lập trình báo giá”, “cách báo giá khách hàng”.
3. Đọc tiêu đề của video nhiều lượt xem để thấy người ta gọi nỗi đau ra sao (ví dụ “bị phá giá”, “bid rớt dự án”). Học cách gọi, không chép câu.
4. Lượt xem trên trang tìm kiếm không phải lượng tìm kiếm; không gọi là “hot”.

**Bình luận ghim:** như TikTok, video dài thì kèm được link bài (`https://tuanitz.com/<slug>`). Cần bật tính năng nâng cao mới ghim được.

## Ảnh bìa

**YouTube (16:9):** dùng luôn bìa bài blog `media/<slug>/...-cover.png` (1280x720), admin tự hiện ở tab YouTube. Không vẽ thêm, trừ khi chủ yêu cầu bìa riêng.

**TikTok (9:16):**

- **1080x1920 PNG**, lưu `media/<slug>/tiktok-cover.png` (đúng tên này, admin hiện ở tab TikTok kèm nút tải). `draw.js` để ở `_workspace/video/<slug>/`.
- Vẽ như `blog-visuals`, theme `ocean`, từ thư mục skill đó:
  `python -I scripts/sketch/build.py <draw.js> <ra.png> --w 1080 --h 1920 --width 1080 --theme ocean`
- **Vùng an toàn:** chữ chính trong y 240-1680 (lưới hồ sơ TikTok cắt còn 3:4 ở giữa), x 60-960 (app đè nút bên phải). Số từ hướng dẫn bên thứ ba.
- Một hook 4-8 chữ cỡ **130px trở lên**, từ khóa vàng; một hình hay cặp số tương phản; tối đa một dòng phụ. Không chép tiêu đề blog, không domain, thời hạn ưu đãi, "ví dụ".
- Qua "Visual QA"; thu còn 270x480 vẫn đọc được hook.
- **Cách đặt bìa (dặn chủ):** TikTok chỉ chắc chắn cho chọn một khung hình trong video, nên chèn ảnh này thành đoạn rất ngắn ở đầu video rồi bấm “Chọn ảnh bìa” và chọn đúng khung đó.

## Xu hướng 2027 (báo cáo chính thức, không riêng mảng lập trình)

- TikTok Next 2027: giữ người xem quay lại bằng **series**, video trả lời bình luận, tutorial cho câu hỏi hay gặp. AI để chuyển thể ý tưởng, không sản xuất hàng loạt.
- YouTube: có Shorts Series (mùa, tập), thử nhiều bản A/B; từ 1/2/2027 ngưỡng chia doanh thu và vào YPP thay đổi.
- Áp dụng: bài cùng chủ đề thì đề xuất đánh "Phần 1, 2" trong mô tả khi chủ làm nhiều video.

## Giọng

Xưng "mình", gọi "bạn", không emoji, không "Đừng bỏ lỡ". Số và khẳng định phải có trong bài blog. Viết xong soát bằng `vn-humanize`.

## Lưu vào admin

Tạo file JSON trong scratchpad rồi `cd backend && DB_HOST=127.0.0.1 npx tsx scripts/import-fb-post.ts <file.json>`:

```json
[
  { "mode": "tiktok", "post_slug": "<slug>", "title": "<tên bài>", "body": "<mô tả + hashtag>", "first_comment": "<bình luận ghim>" },
  { "mode": "youtube", "post_slug": "<slug>", "title": "<tiêu đề video>", "body": "<mô tả>", "first_comment": "<bình luận ghim>" }
]
```

Chủ xem ở **/admin/posts → sửa bài → tab TikTok / YouTube**. **Không tự đăng** và không đưa lên VPS khi chưa được đồng ý. Đăng bài lên VPS thì ảnh bìa đi theo `media/<slug>/`, còn mô tả nằm trong DB local, chưa được chuyển lên.

## Giao bài

Trong chat: mô tả, hashtag, bình luận ghim cho từng nền tảng, tiêu đề YouTube, đường dẫn ảnh bìa, việc cần bật (nhãn AI, công bố thương mại), và gì chưa kiểm.

## Nguồn

[Hashtag YouTube](https://support.google.com/youtube/answer/6390658) · [Link YouTube](https://support.google.com/youtube/answer/13748639) · [Shorts 3 phút](https://support.google.com/youtube/answer/15424877) · [Nhãn AI YouTube](https://support.google.com/youtube/answer/14328491) · [Kiếm tiền, nội dung không chân thực](https://support.google.com/youtube/answer/1311392) · [TikTok: toàn vẹn nội dung](https://www.tiktok.com/safety/en/policies-and-engagement/integrity-authenticity) · [TikTok: tìm kiếm](https://www.tiktok.com/creator-academy/article/Getting-discovered-with-Search) · [TikTok: ảnh bìa](https://www.tiktok.com/support/faq_detail?id=7636670084584479253) · [TikTok: nhãn AI](https://www.tiktok.com/support/faq_detail?id=7636670084747893268) · [TikTok: nội dung thương mại](https://www.tiktok.com/community-guidelines/en/regulated-commercial-activities) · [TikTok Next 2027](https://newsroom.tiktok.com/tiktok-next-eu2027) · [TikTok API](https://developers.tiktok.com/doc/content-posting-api-reference-direct-post)
