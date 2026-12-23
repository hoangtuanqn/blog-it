# Ảnh trong bài: chọn ảnh nào, lấy ở đâu, chèn thế nào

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
