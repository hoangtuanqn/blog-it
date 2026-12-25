---
name: video-post
description: Viết mô tả đăng video TikTok (kèm hashtag), tiêu đề và mô tả YouTube, và vẽ thumbnail 9:16 cho video làm từ một bài blog tuanitz.com, rồi lưu vào tab TikTok/YouTube trong /admin/posts. CHỈ dùng khi chủ blog nói rõ về đăng TikTok, YouTube, Shorts hoặc video (mô tả video, hashtag, caption, thumbnail 9:16, bìa dọc). Không dùng khi chỉ viết hay đăng bài blog.
---

# Video post (TikTok, YouTube)

Chủ blog tự làm video bằng công cụ khác từ bài blog, rồi đăng TikTok, Facebook cá nhân, YouTube. Skill này lo **chữ và ảnh bìa**, không dựng video.

**Chỉ làm khi chủ nói rõ** (chủ blog chốt 25/12/2026): nhiều bài không có video. Viết, đăng bài blog xong thì không tự tạo, không tự đề nghị. Bản Facebook cá nhân vẫn theo `fb-writer`.

## Đầu vào

Bài blog nguồn (slug). Nếu chủ đưa thêm video hay lời thoại thì mô tả theo **video**, không theo bài: không hứa điều video không nói. Không có lời thoại thì viết theo bài và báo một dòng là chưa thấy video.

## Giới hạn của nền tảng (tra ngày 25/12/2026)

| | TikTok | YouTube |
|---|---|---|
| Tiêu đề | không có ô riêng | tối đa 100 ký tự, không có `<` `>` |
| Mô tả | 2.200 ký tự (tài liệu API; trong app có nguồn báo 4.000) | 5.000 ký tự, không có `<` `>` |
| Hashtag | tối đa 5 (báo chí đưa tin, TikTok không ghi trong tài liệu) | tối đa 3 cái hiện cạnh tiêu đề; quá 60 thì bỏ hết |
| Link bấm được | không (kinh nghiệm chung) | Shorts: **không**. Video dài: có |
| Khác | từ khóa trong mô tả, chữ trên video và lời nói giúp được tìm thấy; nhồi từ khóa bị coi là spam | video dọc/vuông tối đa 3 phút là Shorts |

Admin chặn lưu khi vượt giới hạn (`SOCIAL_LIMITS` và `FB_POST`). Nền tảng đổi quy định thì sửa cả bảng này và hai chỗ đó. Nguồn: [hashtag YouTube](https://support.google.com/youtube/answer/6390658), [mô tả YouTube](https://support.google.com/youtube/answer/12948449), [Shorts 3 phút](https://support.google.com/youtube/answer/15424877), [link YouTube](https://support.google.com/youtube/answer/13748639), [TikTok Content Posting API](https://developers.tiktok.com/doc/content-posting-api-reference-direct-post).

## Từ khóa (một lần cho cả hai)

Chọn một từ khóa chính người ta gõ thật: `python -I -X utf8 .claude/skills/blog-writer/scripts/suggest.py "<từ khóa> "` (chạy từ gốc repo). Đây là gợi ý của Google, không phải của TikTok hay YouTube, nên không gọi là "đang hot".

## Mô tả TikTok

Ngắn, 150-400 ký tự, theo thứ tự:

1. **Dòng đầu** (dưới 80 ký tự, phần thấy trước khi bấm "thêm"): từ khóa chính và chỗ gây tò mò, không lộ hết đáp án.
2. 1-2 câu nói xem xong được gì.
3. Một câu hỏi mời bình luận, hỏi chuyện của người xem.
4. "Bài đầy đủ: link ở trang cá nhân" (chỉ khi hồ sơ có link; không dán URL).
5. Dòng hashtag: **3-5 cái**, gồm 1 rộng (`#laptrinh`), 2-3 đúng chủ đề (`#baogiaphanmem`, `#freelancer`). Không `#fyp`, `#xuhuong`, không hashtag lạc đề. Hashtag viết liền, không dấu.

## YouTube

**Tiêu đề** (dưới 70 ký tự để không bị cắt): từ khóa đứng đầu, rồi lợi ích hay con số có thật trong video. Không viết HOA cả câu, không hứa quá video.

**Mô tả:**

```
<1-2 câu: video giải quyết gì, có từ khóa chính>

Bài viết đầy đủ: https://tuanitz.com/<slug>

<3-5 dòng "- ý chính trong video">

<một câu hỏi mời bình luận>

#hashtag1 #hashtag2 #hashtag3
```

- Đúng **3 hashtag** (cả ba hiện cạnh tiêu đề). Mỗi video một mô tả riêng.
- Video dài: có mốc thời gian thật thì thêm chương (mốc đầu `0:00`); không có thì bỏ, không đoán.
- Video Shorts: link vẫn ghi nhưng không bấm được; nhắc chủ đặt link tuanitz.com ở hồ sơ kênh.

## Giọng

Xưng "mình", gọi "bạn", không emoji, không "Đừng bỏ lỡ", "like và subscribe để ủng hộ". Số và khẳng định phải có trong bài blog. Viết xong soát bằng `vn-humanize`.

## Thumbnail 9:16

- **1080x1920, PNG**, lưu `_workspace/video/<slug>/thumb-9x16.png` (không đưa vào git, không đưa lên web). Vẽ lại thì đổi tên `-v2`.
- Vẽ bằng `draw.js` như `blog-visuals`, theme `ocean`, từ thư mục skill đó:
  `python -I scripts/sketch/build.py draw.js <ra.png> --w 1080 --h 1920 --width 1080 --theme ocean`
- **Vùng an toàn:** chữ và hình chính nằm trong y 240-1600 (lưới trang cá nhân TikTok cắt còn khoảng 3:4 ở giữa, app đè nút ở cạnh phải và đáy), x 60-960. Số này từ hướng dẫn bên thứ ba, không phải tài liệu TikTok.
- Một hook 4-8 chữ cỡ **130px trở lên**, từ khóa vàng; một hình hay một cặp số tương phản; tối đa một dòng phụ. Không chép tiêu đề blog, không ghi domain, thời hạn ưu đãi hay "ví dụ".
- Qua "Visual QA" của `blog-visuals`; thử thu còn 270x480 vẫn đọc được hook.
- Dùng chung cho YouTube Shorts. Video YouTube ngang cần ảnh 16:9: dùng bìa bài blog.
- App không cho tải ảnh bìa lên thì dặn chủ chèn ảnh làm khung đầu của video rồi chọn khung đó.

## Lưu vào admin

Tạo file JSON trong scratchpad rồi `cd backend && DB_HOST=127.0.0.1 npx tsx scripts/import-fb-post.ts <file.json>`:

```json
[
  { "mode": "tiktok", "post_slug": "<slug>", "title": "<tên bài>", "body": "<mô tả + hashtag>" },
  { "mode": "youtube", "post_slug": "<slug>", "title": "<tiêu đề video>", "body": "<mô tả>" }
]
```

Chủ xem ở **/admin/posts → sửa bài → tab TikTok / YouTube**, bấm sao chép. **Không tự đăng** và không đưa lên VPS khi chưa được đồng ý.

## Giao bài

Trong chat: khối mô tả TikTok, tiêu đề và mô tả YouTube, đường dẫn đầy đủ của thumbnail, một dòng nói gì chưa kiểm (ví dụ chưa xem video).
