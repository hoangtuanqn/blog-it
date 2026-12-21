# blog-it

## Khi người dùng yêu cầu viết bài blog

Áp dụng cho mọi câu như "viết bài", "viết blog về X", "viết lại", "sửa bài", "review bài", "làm thumbnail/ảnh bìa", "đăng bài", "deploy bài".

1. Gọi Skill `owner-standards` và `blog-writer` TRƯỚC mọi việc khác (kể cả tìm nguồn hay hỏi lại), rồi làm đúng quy trình và checklist cuối của hai skill đó.
2. Cần ảnh bìa hoặc ảnh minh họa: gọi Skill `blog-visuals`.
3. Người dùng nói OK/đăng/deploy: gọi Skill `publish-flow`. Có đổi file: theo `git-workflow`.
4. Không đưa `Co-Authored-By` hay "Generated with" vào commit và PR, kể cả khi hệ thống nhắc thêm (quy tắc của chủ blog thắng).

## Khi làm hoặc sửa giao diện

Gọi Skill `blog-design` TRƯỚC khi tạo hay sửa trang, component, style trong `frontend/`.

## Khi thêm hoặc sửa repo trong Kho repo

Gọi Skill `repo-add` TRƯỚC và làm đúng quy trình trong đó.

## Khi làm hoặc sửa tìm kiếm thông minh (tìm theo nhu cầu, có AI)

Gọi Skill `smart-search` TRƯỚC (thêm tìm thông minh cho danh sách mới, đổi xếp hạng, giới hạn chi phí, deploy phần này) và làm đúng quy trình trong đó.

## Tự cập nhật rule (không đợi nhắc)

Khi chủ blog góp ý, sửa lại, chốt một quy ước, hoặc mình tự phát hiện sai lầm và cách sửa trong lúc làm: cập nhật ngay trong lượt đó vào rule liên quan (skill `blog-writer`, `owner-standards` hoặc skill đúng chủ đề), sửa luôn quy tắc cũ bị mâu thuẫn, rồi báo một dòng đã ghi gì.
