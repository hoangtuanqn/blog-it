import { Avatar } from '@/components/ui/Avatar';

export function AuthorIntro() {
  return (
    <section aria-label="Về tác giả" className="flex gap-4 items-start">
      <Avatar className="w-14 h-14" />
      <div>
        <p className="font-display text-lg font-semibold">Chào, mình là Tuấn</p>
        <p className="mt-1 text-sm text-muted leading-relaxed">
          Software Engineer &amp; Founder MST Software. Nghiên cứu và phát triển các giải pháp công nghệ trong lĩnh vực
          MMO, giúp doanh nghiệp bán hàng trực tuyến tự động hóa quy trình vận hành và nâng cao hiệu quả kinh doanh.
          Sinh viên năm 2 Đại học FPT, tốt nghiệp loại xuất sắc FPT Aptech (2024–2026).
        </p>
      </div>
    </section>
  );
}
