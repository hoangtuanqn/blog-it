import type { Metadata } from 'next';
import Link from 'next/link';
import { LegalPage } from '@/components/layout/LegalPage';
import { pageMetadata } from '@/lib/seo';

export const metadata: Metadata = pageMetadata({
  title: 'Chính sách bảo mật',
  description:
    'Tuấn IT thu thập dữ liệu nào, dùng để làm gì, lưu ở đâu và bạn kiểm soát nó ra sao khi đọc blog tuanitz.com.',
  path: '/chinh-sach-bao-mat',
});

export default function PrivacyPage() {
  return (
    <LegalPage title="Chính sách bảo mật" updated="17/12/2026">
      <p>
        Trang này giải thích blog tuanitz.com (gọi tắt là “Tuấn IT”) xử lý dữ liệu của bạn như thế nào. Mình chỉ thu
        thập những gì thật sự cần để blog chạy và để hiểu bài nào đang được đọc.
      </p>

      <h2>1. Dữ liệu lưu trên trình duyệt của bạn</h2>
      <ul>
        <li>
          <strong>Giao diện sáng/tối</strong>: lưu lựa chọn của bạn trong bộ nhớ trình duyệt (localStorage) để lần sau
          mở lại đúng giao diện.
        </li>
        <li>
          <strong>Bài đã lưu</strong>: danh sách bài bạn bấm “lưu để đọc sau” nằm trên thiết bị của bạn. Nếu bạn đăng
          nhập (mục 2), danh sách này được gửi lên tài khoản của bạn.
        </li>
      </ul>
      <p>Bạn xóa dữ liệu trang web trong cài đặt trình duyệt là các thông tin trên mất đi.</p>

      <h2>2. Đăng nhập bằng Google, bình luận và gợi ý bài</h2>
      <p>
        Bạn có thể đăng nhập bằng tài khoản Google để bình luận và nhận gợi ý bài. Khi đăng nhập, mình nhận từ Google mã
        định danh tài khoản, tên, ảnh đại diện và địa chỉ email. Mình dùng email để nhận diện tài khoản và liên hệ khi
        cần, không hiển thị công khai và không dùng để gửi quảng cáo. Mình không nhận mật khẩu Google của bạn.
      </p>
      <ul>
        <li>
          <strong>Phiên đăng nhập</strong>: lưu bằng một cookie bảo mật (HttpOnly) trong 30 ngày hoặc đến khi bạn đăng
          xuất.
        </li>
        <li>
          <strong>Bình luận</strong>: nội dung, thời gian, tên và ảnh đại diện của bạn hiển thị công khai dưới bài. Bạn
          xóa được bình luận của mình bất cứ lúc nào.
        </li>
        <li>
          <strong>Gợi ý bài</strong>: mình ghi lại bài bạn đã đọc và đã lưu để xếp mục “Dành cho bạn”. Việc này chạy
          trên máy chủ của mình, không dùng AI bên ngoài và không chia sẻ cho bên thứ ba.
        </li>
      </ul>
      <p>
        Muốn xóa tài khoản và toàn bộ dữ liệu liên quan, hãy liên hệ qua{' '}
        <Link href="/about#contact">trang liên hệ</Link>.
      </p>

      <h2>3. Công cụ phân tích (Google Tag Manager)</h2>
      <p>
        Blog dùng Google Tag Manager để quản lý các thẻ đo lường. Khi bạn truy cập, Google có thể đặt cookie và nhận
        thông tin kỹ thuật như địa chỉ IP, loại trình duyệt, thiết bị, trang bạn xem và nguồn truy cập. Mình dùng số
        liệu tổng hợp này để biết bài nào hữu ích và cải thiện nội dung, không dùng để nhận diện cá nhân bạn.
      </p>
      <p>
        Bạn có thể chặn hoặc xóa cookie trong trình duyệt, hoặc dùng tiện ích chặn theo dõi. Xem thêm cách Google xử lý
        dữ liệu tại{' '}
        <a href="https://policies.google.com/technologies/partner-sites" rel="noopener noreferrer" target="_blank">
          policies.google.com
        </a>
        .
      </p>

      <h2>4. Quảng cáo và liên kết tiếp thị</h2>
      <p>
        Một số bài có banner gắn liên kết tiếp thị (hiện là của AZDIGI), được ghi rõ là “Quảng cáo”. Nếu bạn mua qua
        liên kết đó, mình nhận hoa hồng. Khi bạn bấm, AZDIGI có thể đặt cookie để ghi nhận người giới thiệu theo chính
        sách của họ. Phía mình chỉ đếm tổng số lượt bấm, không gắn với danh tính của bạn.
      </p>

      <h2>5. Biểu mẫu liên hệ và email thông báo bài mới</h2>
      <p>
        Khi bạn điền email hoặc lời nhắn ở trang <Link href="/about#contact">Về mình</Link>, thông tin chỉ dùng để phản
        hồi bạn. Nếu bạn tự tick “Thông báo bài mới” ở trang Tài khoản, mình dùng email tài khoản Google của bạn và các
        chủ đề bạn chọn để gửi tối đa mỗi tuần một email về bài mới. Việc tick này được thực hiện khi bạn đã đăng nhập,
        nên mình không gửi thêm email xác nhận. Mình lưu thời điểm bạn đồng ý, và dùng Resend (dịch vụ gửi email) để
        gửi, nên email và tên của bạn được chuyển cho Resend chỉ để gửi thư này. Mỗi email có link hủy một chạm; bạn
        cũng tắt được ở trang Tài khoản, khi đó mình xóa cấu hình thông báo của bạn. Mình không bán, trao đổi hay cho
        bên thứ ba khác thông tin này.
      </p>

      <h2>6. Nhật ký máy chủ</h2>
      <p>
        Như hầu hết website, máy chủ ghi lại nhật ký truy cập (địa chỉ IP, thời gian, đường dẫn, trình duyệt) để vận
        hành, phát hiện lỗi và chống lạm dụng. Nhật ký chỉ giữ trong thời gian cần thiết cho mục đích đó.
      </p>

      <h2>7. Dịch vụ bên thứ ba</h2>
      <ul>
        <li>
          <strong>Google</strong>: Tag Manager như mục 3 và đăng nhập bằng Google như mục 2.
        </li>
        <li>
          <strong>Liên kết ra ngoài</strong>: bài viết có thể dẫn tới trang khác. Mình không kiểm soát chính sách của
          các trang đó, bạn nên đọc chính sách của họ.
        </li>
      </ul>

      <h2>8. Trẻ em</h2>
      <p>Blog hướng tới người làm kỹ thuật và không chủ ý thu thập dữ liệu của trẻ em dưới 13 tuổi.</p>

      <h2>9. Quyền của bạn</h2>
      <p>
        Bạn có quyền hỏi mình đang giữ dữ liệu gì về bạn, yêu cầu chỉnh sửa hoặc xóa. Hãy liên hệ qua{' '}
        <Link href="/about#contact">trang liên hệ</Link>.
      </p>

      <h2>10. Thay đổi chính sách</h2>
      <p>
        Khi có thay đổi, mình sẽ cập nhật nội dung và ngày ở đầu trang này. Việc bạn tiếp tục dùng blog sau đó nghĩa là
        bạn đồng ý với bản cập nhật. Xem thêm <Link href="/dieu-khoan">Điều khoản sử dụng</Link>.
      </p>
    </LegalPage>
  );
}
