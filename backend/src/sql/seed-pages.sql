-- Nội dung ban đầu của hai trang pháp lý; sau đó sửa trong /admin/pages
SET NAMES utf8mb4;

INSERT IGNORE INTO pages (id, slug, title, meta_description, content_md, status, created_at, updated_at)
VALUES (UUID(), 'chinh-sach-bao-mat', 'Chính sách bảo mật', 'Tuấn IT thu thập dữ liệu nào, dùng để làm gì, lưu ở đâu và bạn kiểm soát nó ra sao khi đọc blog tuanitz.com.',
'Trang này giải thích blog tuanitz.com (gọi tắt là “Tuấn IT”) xử lý dữ liệu của bạn như thế nào. Mình chỉ thu thập những gì thật sự cần để blog chạy và để hiểu bài nào đang được đọc.

## 1. Dữ liệu lưu trên trình duyệt của bạn

- **Giao diện sáng/tối**: lưu lựa chọn của bạn trong bộ nhớ trình duyệt (localStorage) để lần sau mở lại đúng giao diện.
- **Bài đã lưu**: danh sách bài bạn bấm “lưu để đọc sau” nằm trên thiết bị của bạn. Nếu bạn đăng nhập (mục 2), danh sách này được gửi lên tài khoản của bạn.

Bạn xóa dữ liệu trang web trong cài đặt trình duyệt là các thông tin trên mất đi.

## 2. Tài khoản, bình luận và gợi ý bài

Bạn có thể tạo tài khoản và đăng nhập bằng Google, GitHub hoặc email và mật khẩu để bình luận, nhận gợi ý bài và mua gói VIP.

- **Google hoặc GitHub**: mình nhận mã định danh tài khoản, tên, ảnh đại diện và địa chỉ email. Mình không nhận mật khẩu của bạn ở các dịch vụ này.
- **Email và mật khẩu**: mình lưu tên hiển thị, email và mật khẩu đã băm một chiều (không lưu mật khẩu gốc), và gửi email để xác minh địa chỉ hoặc đặt lại mật khẩu.

Email dùng để nhận diện tài khoản và liên hệ khi cần, không hiển thị công khai và không dùng để gửi quảng cáo.

- **Phiên đăng nhập**: lưu bằng một cookie bảo mật (HttpOnly) trong 30 ngày hoặc đến khi bạn đăng xuất.
- **Bình luận**: nội dung, thời gian, tên và ảnh đại diện của bạn hiển thị công khai dưới bài. Bạn xóa được bình luận của mình bất cứ lúc nào.
- **Gợi ý bài**: mình ghi lại bài bạn đã đọc và đã lưu để xếp mục “Dành cho bạn”. Việc này chạy trên máy chủ của mình, không dùng AI bên ngoài và không chia sẻ cho bên thứ ba.

Muốn xóa tài khoản và toàn bộ dữ liệu liên quan, hãy liên hệ qua [trang liên hệ](/about#contact).

## 3. Công cụ phân tích (Google Tag Manager)

Blog dùng Google Tag Manager để quản lý các thẻ đo lường. Khi bạn truy cập, Google có thể đặt cookie và nhận thông tin kỹ thuật như địa chỉ IP, loại trình duyệt, thiết bị, trang bạn xem và nguồn truy cập. Mình dùng số liệu tổng hợp này để biết bài nào hữu ích và cải thiện nội dung, không dùng để nhận diện cá nhân bạn.

Bạn có thể chặn hoặc xóa cookie trong trình duyệt, hoặc dùng tiện ích chặn theo dõi. Xem thêm cách Google xử lý dữ liệu tại [policies.google.com](https://policies.google.com/technologies/partner-sites).

## 4. Quảng cáo và liên kết tiếp thị

Một số bài có banner gắn liên kết tiếp thị (hiện là của AZDIGI), được ghi rõ là “Quảng cáo”. Nếu bạn mua qua liên kết đó, mình nhận hoa hồng. Khi bạn bấm, AZDIGI có thể đặt cookie để ghi nhận người giới thiệu theo chính sách của họ. Phía mình chỉ đếm tổng số lượt bấm, không gắn với danh tính của bạn.

## 5. Biểu mẫu liên hệ và email thông báo bài mới

Khi bạn điền email hoặc lời nhắn ở trang [Về mình](/about#contact), thông tin chỉ dùng để phản hồi bạn. Nếu bạn tự tick “Thông báo bài mới” ở trang Tài khoản, mình dùng email tài khoản của bạn và các chủ đề bạn chọn để gửi tối đa mỗi tuần một email về bài mới. Việc tick này được thực hiện khi bạn đã đăng nhập, nên mình không gửi thêm email xác nhận. Mình lưu thời điểm bạn đồng ý, và dùng Resend (dịch vụ gửi email) để gửi, nên email và tên của bạn được chuyển cho Resend chỉ để gửi thư này. Mỗi email có link hủy một chạm; bạn cũng tắt được ở trang Tài khoản, khi đó mình xóa cấu hình thông báo của bạn. Mình không bán, trao đổi hay cho bên thứ ba khác thông tin này.

## 6. Luyện phỏng vấn, giọng nói và AI

Khi bạn dùng tính năng luyện phỏng vấn (gói VIP), dữ liệu được xử lý như sau:

- **Câu trả lời**: câu bạn gõ hoặc đã chép từ lời nói, điểm và nhận xét được lưu vào tài khoản để bạn xem lại và ôn tập.
- **AI chấm và phỏng vấn thử**: nội dung câu trả lời được gửi tới Anthropic (Claude) để chấm điểm và tạo lời đáp của người phỏng vấn. Mình không gửi kèm tên hay email của bạn.
- **Tìm theo vấn đề**: khi bạn dùng tính năng này, câu bạn gõ được gửi tới OpenAI và Anthropic (Claude) để tìm bài phù hợp. Câu không ra kết quả được lưu 90 ngày để mình biết nên viết thêm gì, không gắn với tài khoản hay địa chỉ IP.
- **Ghi âm**: trình duyệt chỉ bật micro khi bạn cho phép. Đoạn ghi âm được gửi qua máy chủ của mình tới ElevenLabs để chép thành chữ. Mình không lưu file ghi âm; việc ElevenLabs xử lý dữ liệu theo chính sách của họ.
- **Giọng đọc**: giọng người phỏng vấn do AI tạo ra.
- **Giọng của trình duyệt**: một số trình duyệt tự gửi âm thanh tới nhà cung cấp của họ khi nhận dạng giọng nói.

Bạn bấm “Xóa dữ liệu phỏng vấn của tôi” ở trang [Luyện phỏng vấn](/phong-van) để xóa câu trả lời, điểm và nhận xét. Hệ thống vẫn giữ số lượt đã chấm và thời điểm chấm để tính hạn mức.

Khi bạn mua VIP bằng chuyển khoản, mình nhận thông tin giao dịch (số tiền, nội dung, thời gian) qua SePay để kích hoạt gói.

## 7. Nhật ký máy chủ

Như hầu hết website, máy chủ ghi lại nhật ký truy cập (địa chỉ IP, thời gian, đường dẫn, trình duyệt) để vận hành, phát hiện lỗi và chống lạm dụng. Nhật ký chỉ giữ trong thời gian cần thiết cho mục đích đó.

## 8. Dịch vụ bên thứ ba

- **Google**: Tag Manager như mục 3 và đăng nhập như mục 2.
- **GitHub**: đăng nhập như mục 2.
- **Resend**: gửi email xác minh, đặt lại mật khẩu, biên nhận và thông báo bài mới.
- **Liên kết ra ngoài**: bài viết có thể dẫn tới trang khác. Mình không kiểm soát chính sách của các trang đó, bạn nên đọc chính sách của họ.

## 9. Trẻ em

Blog hướng tới người làm kỹ thuật và không chủ ý thu thập dữ liệu của trẻ em dưới 13 tuổi.

## 10. Quyền của bạn

Bạn có quyền hỏi mình đang giữ dữ liệu gì về bạn, yêu cầu chỉnh sửa hoặc xóa. Hãy liên hệ qua [trang liên hệ](/about#contact).

## 11. Thời gian lưu, quyền truy cập và bảo mật

- **Thời gian lưu**: dữ liệu tài khoản được giữ đến khi bạn yêu cầu xóa tài khoản. Dữ liệu giao dịch mua VIP được giữ theo thời hạn pháp luật yêu cầu, kể cả sau khi xóa tài khoản.
- **Ai được truy cập**: chỉ người vận hành blog, các dịch vụ nêu ở trang này trong phạm vi công việc của họ, và cơ quan nhà nước khi có yêu cầu đúng pháp luật.
- **Bảo mật**: kết nối được mã hóa (HTTPS), mật khẩu được băm, cookie phiên đăng nhập không đọc được bằng mã trên trang.
- **Khiếu nại về dữ liệu**: gửi theo [quy trình giải quyết khiếu nại](/giai-quyet-khieu-nai), được xác nhận trong 24 giờ.

## 12. Thay đổi chính sách

Khi có thay đổi, mình sẽ cập nhật nội dung và ngày ở đầu trang này. Việc bạn tiếp tục dùng blog sau đó nghĩa là bạn đồng ý với bản cập nhật. Xem thêm [Điều khoản sử dụng](/dieu-khoan).',
'published', '2026-12-17 00:00:00', '2026-12-17 00:00:00');

INSERT IGNORE INTO pages (id, slug, title, meta_description, content_md, status, created_at, updated_at)
VALUES (UUID(), 'dieu-khoan', 'Điều khoản sử dụng', 'Điều khoản khi đọc, chia sẻ và sử dụng nội dung trên blog tuanitz.com của Tuấn IT.',
'Khi truy cập tuanitz.com (“Tuấn IT”), bạn đồng ý với các điều khoản dưới đây. Nếu không đồng ý, bạn vui lòng ngừng sử dụng blog.

## 1. Mục đích nội dung

Bài viết chia sẻ kiến thức và kinh nghiệm cá nhân về lập trình, hệ thống và DevOps, chỉ mang tính tham khảo. Mình cố gắng viết chính xác, nhưng công nghệ thay đổi nhanh nên nội dung có thể chưa đầy đủ hoặc đã cũ. Hãy kiểm tra lại với tài liệu chính thức và thử trong môi trường an toàn trước khi áp dụng vào hệ thống thật.

## 2. Miễn trừ trách nhiệm

Nội dung được cung cấp “nguyên trạng”, không bảo đảm nào về tính phù hợp cho mục đích cụ thể. Mình không chịu trách nhiệm cho thiệt hại phát sinh từ việc bạn áp dụng thông tin, mã nguồn hay lệnh trong bài, nhất là các thao tác trên dữ liệu và máy chủ production.

## 3. Quyền sở hữu và cách dùng lại nội dung

- Văn bản, hình minh họa và bố cục do Tuấn IT tạo ra thuộc quyền của tác giả.
- Bạn được chia sẻ liên kết, trích dẫn ngắn kèm ghi rõ nguồn và liên kết về bài gốc.
- Không sao chép toàn bộ bài, đăng lại thương mại hoặc nhận là của mình khi chưa được đồng ý.
- Mã nguồn và tên thương hiệu của bên thứ ba trong bài thuộc về chủ sở hữu tương ứng và theo giấy phép của họ.

## 4. Luyện phỏng vấn và gói VIP

- Gói VIP trả một lần cho số tháng bạn chọn, không tự động gia hạn hay trừ tiền.
- **Không hoàn tiền**: phí đã thanh toán không được hoàn lại, kể cả khi bạn chưa dùng hết thời hạn. Hãy đọc thử các câu miễn phí trước khi mua.
- Giọng nói, AI chấm câu trả lời và phỏng vấn thử chỉ dành cho VIP. AI chấm có hạn mức tính theo 30 ngày, ghi ở [bảng giá](/phong-van/bang-gia).
- Điểm, nhận xét và lời phản biện do AI tạo ra, **có thể sai**. Chúng chỉ để luyện tập, không phải đánh giá năng lực và không bảo đảm kết quả phỏng vấn thật.
- Đáp án mẫu dành cho việc học của riêng bạn: không chia sẻ tài khoản VIP, không sao chép hàng loạt hay đăng lại đáp án.
- Không đọc hay gửi thông tin mật của công ty, khách hàng hoặc người khác vào câu trả lời.

## 5. Hành vi không được phép

- Cố ý gây quá tải, dò quét lỗ hổng hay truy cập trái phép vào hệ thống.
- Dùng công cụ tự động thu thập nội dung với tần suất gây ảnh hưởng đến việc vận hành.
- Gửi nội dung vi phạm pháp luật hoặc quấy rối qua biểu mẫu liên hệ.

## 6. Liên kết bên ngoài

Bài viết có thể dẫn tới website khác. Mình không kiểm soát và không chịu trách nhiệm về nội dung hay chính sách của các trang đó.

## 7. Quyền riêng tư

Cách mình xử lý dữ liệu được nêu trong [Chính sách bảo mật](/chinh-sach-bao-mat).

## 8. Thay đổi và liên hệ

Mình có thể cập nhật điều khoản này và sẽ đổi ngày ở đầu trang. Có góp ý, báo lỗi nội dung hay yêu cầu gỡ bài, bạn liên hệ qua [trang liên hệ](/about#contact).

## 9. Luật áp dụng

Điều khoản này được hiểu và áp dụng theo pháp luật Việt Nam.',
'published', '2026-12-16 00:00:00', '2026-12-16 00:00:00');
