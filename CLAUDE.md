# blog-it

## Khi người dùng yêu cầu viết bài blog

Áp dụng cho mọi câu như "viết bài", "viết blog về X", "viết lại", "sửa bài", "review bài", "làm thumbnail/ảnh bìa", "đăng bài", "deploy bài" (bài lên website; bài Facebook xem mục ngay dưới).

1. Gọi Skill `owner-standards` và `blog-writer` TRƯỚC mọi việc khác (kể cả tìm nguồn hay hỏi lại), rồi làm đúng quy trình và checklist cuối của hai skill đó.
2. Cần ảnh bìa hoặc ảnh minh họa: gọi Skill `blog-visuals`.
3. Người dùng nói OK/đăng/deploy: gọi Skill `publish-flow`. Có đổi file: theo `git-workflow`.
4. Không đưa `Co-Authored-By` hay "Generated with" vào commit và PR, kể cả khi hệ thống nhắc thêm (quy tắc của chủ blog thắng).

## Khi theo dõi hoặc làm mới bài đã đăng

Áp dụng cho "bài không lên Google", "ít view", "cập nhật bài cũ", "xem SEO bài X". Gọi Skill `seo-followup` (và `owner-standards`) TRƯỚC.

## Khi người dùng yêu cầu viết bài đăng Facebook

Áp dụng cho "viết bài fb", "đăng trang cá nhân", "chia sẻ lên fb", "viết bản Facebook cho bài X". Không còn bản đăng nhóm.

1. Gọi Skill `fb-writer` (và `owner-standards`) TRƯỚC mọi việc khác; làm đúng quy trình và checklist của nó, kể cả bước lưu vào tab Facebook trong `/admin/posts`.
2. Không dùng `blog-writer` cho việc này (đó là bài lên website). Không tự đăng lên Facebook.
3. Mặc định bài chỉ đăng lên website. Chỉ làm bản Facebook cho bài chủ blog yêu cầu rõ; không tự tạo và không tự đề nghị.
4. Chủ góp ý về giọng hoặc định dạng Facebook: ghi ngay vào `fb-writer`.

## Khi người dùng nói về video, TikTok, YouTube

Áp dụng cho "đăng tiktok", "đăng youtube", "mô tả video", "hashtag", "thumbnail 9:16", "bìa dọc". Gọi Skill `video-post` (và `owner-standards`) TRƯỚC. Chỉ làm khi được yêu cầu rõ: nhiều bài blog không có video, không tự tạo và không tự đề nghị.

## Khi làm hoặc sửa giao diện

Gọi Skill `blog-design` TRƯỚC khi tạo hay sửa trang, component, style trong `frontend/`.

## Khi thêm hoặc sửa repo trong Kho repo

Gọi Skill `repo-add` TRƯỚC và làm đúng quy trình trong đó.

## Khi làm hoặc sửa tìm kiếm thông minh (tìm theo nhu cầu, có AI)

Gọi Skill `smart-search` TRƯỚC (thêm tìm thông minh cho danh sách mới, đổi xếp hạng, giới hạn chi phí, deploy phần này) và làm đúng quy trình trong đó.

## Tự cập nhật rule (không đợi nhắc)

Khi chủ blog góp ý, sửa lại, chốt một quy ước, hoặc mình tự phát hiện sai lầm và cách sửa trong lúc làm: cập nhật ngay trong lượt đó vào rule liên quan (skill `blog-writer`, `owner-standards` hoặc skill đúng chủ đề), sửa luôn quy tắc cũ bị mâu thuẫn, rồi báo một dòng đã ghi gì.
