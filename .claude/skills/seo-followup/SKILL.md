---
name: seo-followup
description: Dùng cho bài đã đăng trên tuanitz.com khi chủ blog nói bài không lên Google, ít người xem, ít click, kiểm tra SEO sau khi đăng, cập nhật bài cũ, làm mới bài, gộp hoặc bỏ bài, đọc Search Console. Không dùng để viết bài mới (dùng blog-writer).
---

# Theo dõi và làm mới bài đã đăng

blog-writer lo tới lúc đăng. Skill này lo phần sau đó. Không có số liệu thật thì không kết luận.

## 1. Lấy số liệu
- Search Console của tuanitz.com (nhờ chủ blog mở hoặc xuất file; không tự đăng nhập): truy vấn, số lần hiển thị, CTR, vị trí trung bình, 28 ngày gần nhất.
- Bài mới dưới 4 tuần: chỉ kiểm đã được lập chỉ mục chưa (URL Inspection), chưa sửa nội dung.
- Có API thì khỏi xuất file: skill `claude-seo:seo-google` (Search Console, PageSpeed), script `gsc_query.py` và `pagespeed_check.py`. **Chưa cấu hình (23/12/2026).** Chủ blog cần: service account Google Cloud được thêm làm user trong Search Console, một API key cho PageSpeed, ghi vào `~/.config/claude-seo/google-api.json`; cài `google-api-python-client google-auth`. Hai script này chưa chạy thử.
- Đổi JSON-LD thì kiểm tay bằng Rich Results Test. Công cụ Mobile-Friendly Test đã ngừng, dùng Lighthouse.
- Đo từng trang: skill `claude-seo:seo-page`.
- **Ahrefs (gói free)**, project tuanitz.com đã xác minh, mở bằng Chrome của chủ blog tại app.ahrefs.com: Organic keywords (tìm từ khóa vị trí 11-20 để đẩy lên), Referring domains và Anchors (soi backlink rác), Site Audit (chạy crawl thì hỏi chủ blog trước). Backlink rác không dofollow thì bỏ qua; chỉ disavow khi bị manual action.

## 2. Chọn việc theo triệu chứng
| Thấy gì | Làm gì |
|---|---|
| Nhiều hiển thị, ít click | Sửa title và sapo theo đúng truy vấn thật; giữ slug |
| Vị trí 5-20 | Thêm mục trả lời các truy vấn đang hiện mà bài chưa trả lời; thêm link nội bộ trỏ tới bài |
| Bị xem vì truy vấn khác hẳn ý bài | Xem lại ý định tìm kiếm; thêm mục hoặc viết bài riêng |
| Nội dung lỗi thời (giá, nút bấm, phiên bản) | Đối chiếu lại nguồn, chụp lại ảnh, ghi ngày cập nhật |
| Hai bài tranh cùng một truy vấn | Gộp, chuyển hướng 301 bài yếu (hỏi chủ blog trước) |

## 3. Quy tắc
- Không làm theo, dù bài SEO nào khuyên: mạng PBN, tự động tạo backlink, comment spam, mua backlink (vi phạm chính sách spam của Google); dùng Indexing API cho bài blog (Google chỉ hỗ trợ tin tuyển dụng và video phát trực tiếp).
- Bài hướng dẫn công cụ hay đổi: rà lại mỗi 6-12 tháng, hoặc ngay khi công cụ đổi giao diện hay giá.
- Chỉ đổi ngày cập nhật khi nội dung đổi thật.
- Xóa, gộp, đổi slug: hỏi chủ blog.
- Sửa trên DB local trước, chủ blog xem rồi mới đẩy (`publish-flow`).
- Ghi lại: ngày sửa, sửa gì, số trước khi sửa; 4 tuần sau so lại.
