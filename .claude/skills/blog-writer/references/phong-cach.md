# Chọn phong cách bài viết

Chủ blog chốt 29/12/2026: không viết mọi bài cùng một giọng. Chọn phong cách ở bước 1, dựa vào **người đọc là ai**, rồi giữ một phong cách đến hết bài.

| Phong cách | Người đọc, chủ đề | Mẫu |
|---|---|---|
| **Kỹ thuật** | Dev muốn hiểu cơ chế: backend, AI, bảo mật, hệ thống | `race-condition-la-gi`, `rag-la-gi` |
| **Chia sẻ** | Người không viết code: kinh doanh, thủ tục, mua sắm dịch vụ, nghề nghiệp, mẹo | `chu-ky-so-doanh-nghiep` |
| **Hướng dẫn từng bước** | Người đang cần làm xong một việc | `SKILL.md`, mục “Phong cách viết bài hướng dẫn” |
| **Tin và phân tích** | Người theo dõi công nghệ | `loai-bai.md`; mở bằng sự kiện và ngày |

Tự hỏi: *người gõ từ khóa này có định viết code không?* Có thì Kỹ thuật, không thì Chia sẻ. Cả hai đều có thì viết cho người không biết code, phần cho dev tách bài khác.

## Phong cách Kỹ thuật

Theo toàn bộ quy tắc trong `SKILL.md` và `voice-and-patterns.md`: cơ chế, demo, số đo, đánh đổi, H2 đánh số.

## Phong cách Chia sẻ

Giọng như kể cho một người bạn vừa mở công ty nghe. Những điểm **khác** quy tắc chung (chỗ nào không nhắc thì vẫn theo `SKILL.md`):

- **Mở bằng một tình huống có người, có tiền hoặc có hạn chót.** Nhân vật ví dụ thì ghi “giả sử”, và quay lại nhân vật đó ở giữa bài, cuối bài. Không bịa trải nghiệm của mình hay của khách.
- **Một phép ví von dùng xuyên suốt** thay cho thuật ngữ (chữ ký số = con dấu, nhà cung cấp = két ngân hàng). Thuật ngữ chỉ giữ lại từ người đọc sẽ gặp khi đi mua hoặc làm thủ tục.
- **Nói việc cần làm trước, lý do sau.** Cơ chế chỉ giải thích khi nó đổi quyết định của người đọc.
- **Rút gọn lời, không rút điều kiện.** Bản đầu của 5 bài chữ ký số chỉ được 5,5-6,5 điểm vì cắt mất “mỗi lần giao một hóa đơn”, bước đăng ký chứng thư, giá đang giảm hay niêm yết. Viết lại từ bản kỹ thuật thì đặt hai bản cạnh nhau, soát từng điều kiện, từng bước thủ tục, từng điểm trừ.
- **Bảng tối đa 3 cột.** Bảng giá 4 cột từng bị cắt mất cột “Ký được gì” ở màn hình 375px, đúng cột quan trọng nhất. Ý quyết định thì viết thêm một câu ngay dưới bảng.
- **Hỏi “mua xong dùng được ngay chưa?”.** Bài chữ ký số từng để người đọc tưởng mua lúc sát hạn là ký được, thiếu bước khai với cổng thuế. Nhân vật giả sử phải đi hết các bước thật.
- **Luật:** nói thẳng “được, không được, trong bao lâu”, gắn link vào tên văn bản. Không liệt kê số điều, khoản trong câu.
- **H2 là câu người ta hỏi miệng, không đánh số.** 5-6 mục, mỗi mục 80-200 chữ.
- **Độ dài thân bài khoảng 900-1.200 chữ.** Tối đa 2 bảng, 2 hình.
- **Cho sẵn câu để dùng:** một tin nhắn mẫu gửi bên bán, danh sách việc giao cho người khác.
- **Kết** bằng một việc làm được ngay hôm nay.
- **Không có** code, dòng lệnh, tên hàm, mã lỗi, viết tắt chưa giải nghĩa.
- Vẫn bắt buộc: khung Tóm tắt có “**X là**”, nguồn cho mọi con số, Câu hỏi thường gặp, Kết luận, Nguồn tham khảo.

**Tiêu đề của bài Chia sẻ** nói quyết định hoặc nỗi lo của người đọc bằng lời nói thường, không tả bố cục bài.

- Bị chê: “Chữ ký số doanh nghiệp: 4 loại, vì sao gói rẻ nhất chưa chắc dùng được” (vừa đếm loại vừa giải thích, dài, không có người trong đó).
- Đã đổi: “Chữ ký số doanh nghiệp: mua loại nào để khỏi tốn tiền hai lần?”
- Cách tìm: chạy `suggest.py` xem người ta gõ câu gì, xem title đối thủ trên trang tìm kiếm, rồi tránh khuôn họ đều dùng (“Các loại X: ưu nhược điểm”).

## Chuyên mục và tag theo người đọc

- **Chuyên mục** theo người đọc, không theo công nghệ đứng sau: bài cho chủ doanh nghiệp vào `kinh doanh`, không vào `bảo mật`. Chuyên mục mới cần từ 3 bài.
- **Tag** là chữ người ta đọc và bấm được: tiếng Việt có dấu, cách bằng khoảng trắng (“hóa đơn điện tử”, “chữ ký số”), tên riêng giữ nguyên (“USB Token”). 3-5 tag, gồm một tag chung cho cả cụm và một tag nói đối tượng (“doanh nghiệp”, “kế toán”). Xem tag đang có trước khi tạo mới; không tạo tag chỉ dùng cho đúng một bài.
