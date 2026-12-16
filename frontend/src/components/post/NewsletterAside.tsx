import { NewsletterForm } from "@/components/ui/NewsletterForm";

/** Khối đăng ký giữa bài (chèn trước mục ## thứ 6). */
export function NewsletterAside() {
  return (
    <aside className="my-10 rounded-2xl border border-accent/40 bg-accent/10 p-5 md:p-6" aria-label="Đăng ký nhận bài">
      <p className="font-display text-lg font-bold">Đang đọc thấy hay? Nhận bài mới mỗi tuần</p>
      <NewsletterForm id="mid" size="sm" />
    </aside>
  );
}
