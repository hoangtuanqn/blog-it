import type { Metadata } from 'next';
import Link from 'next/link';
import { LegalPage } from '@/components/layout/LegalPage';
import { pageMetadata } from '@/lib/seo';

export const metadata: Metadata = pageMetadata({
  title: 'Điều khoản sử dụng',
  description: 'Điều khoản khi đọc, chia sẻ và sử dụng nội dung trên blog tuanitz.com của Tuấn IT.',
  path: '/dieu-khoan',
});

export default function TermsPage() {
  return (
    <LegalPage title="Điều khoản sử dụng" updated="16/12/2026">
      <p>
        Khi truy cập tuanitz.com (“Tuấn IT”), bạn đồng ý với các điều khoản dưới đây. Nếu không đồng ý, bạn vui lòng
        ngừng sử dụng blog.
      </p>

      <h2>1. Mục đích nội dung</h2>
      <p>
        Bài viết chia sẻ kiến thức và kinh nghiệm cá nhân về lập trình, hệ thống và DevOps, chỉ mang tính tham khảo.
        Mình cố gắng viết chính xác, nhưng công nghệ thay đổi nhanh nên nội dung có thể chưa đầy đủ hoặc đã cũ. Hãy kiểm
        tra lại với tài liệu chính thức và thử trong môi trường an toàn trước khi áp dụng vào hệ thống thật.
      </p>

      <h2>2. Miễn trừ trách nhiệm</h2>
      <p>
        Nội dung được cung cấp “nguyên trạng”, không bảo đảm nào về tính phù hợp cho mục đích cụ thể. Mình không chịu
        trách nhiệm cho thiệt hại phát sinh từ việc bạn áp dụng thông tin, mã nguồn hay lệnh trong bài, nhất là các thao
        tác trên dữ liệu và máy chủ production.
      </p>

      <h2>3. Quyền sở hữu và cách dùng lại nội dung</h2>
      <ul>
        <li>Văn bản, hình minh họa và bố cục do Tuấn IT tạo ra thuộc quyền của tác giả.</li>
        <li>Bạn được chia sẻ liên kết, trích dẫn ngắn kèm ghi rõ nguồn và liên kết về bài gốc.</li>
        <li>Không sao chép toàn bộ bài, đăng lại thương mại hoặc nhận là của mình khi chưa được đồng ý.</li>
        <li>
          Mã nguồn và tên thương hiệu của bên thứ ba trong bài thuộc về chủ sở hữu tương ứng và theo giấy phép của họ.
        </li>
      </ul>

      <h2>4. Hành vi không được phép</h2>
      <ul>
        <li>Cố ý gây quá tải, dò quét lỗ hổng hay truy cập trái phép vào hệ thống.</li>
        <li>Dùng công cụ tự động thu thập nội dung với tần suất gây ảnh hưởng đến việc vận hành.</li>
        <li>Gửi nội dung vi phạm pháp luật hoặc quấy rối qua biểu mẫu liên hệ.</li>
      </ul>

      <h2>5. Liên kết bên ngoài</h2>
      <p>
        Bài viết có thể dẫn tới website khác. Mình không kiểm soát và không chịu trách nhiệm về nội dung hay chính sách
        của các trang đó.
      </p>

      <h2>6. Quyền riêng tư</h2>
      <p>
        Cách mình xử lý dữ liệu được nêu trong <Link href="/chinh-sach-bao-mat">Chính sách bảo mật</Link>.
      </p>

      <h2>7. Thay đổi và liên hệ</h2>
      <p>
        Mình có thể cập nhật điều khoản này và sẽ đổi ngày ở đầu trang. Có góp ý, báo lỗi nội dung hay yêu cầu gỡ bài,
        bạn liên hệ qua <Link href="/about#contact">trang liên hệ</Link>.
      </p>

      <h2>8. Luật áp dụng</h2>
      <p>Điều khoản này được hiểu và áp dụng theo pháp luật Việt Nam.</p>
    </LegalPage>
  );
}
