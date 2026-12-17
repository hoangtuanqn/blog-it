import { SocialLinks } from '@/components/ui/SocialLinks';
import { ContactForm } from './ContactForm';

export function ContactSection() {
  return (
    <section id="contact" className="mt-6 scroll-mt-24 rounded-2xl border border-line bg-card p-6 md:p-10">
      <div className="grid gap-8 md:grid-cols-2">
        <div>
          <h2 className="font-display text-2xl font-bold">Liên hệ và hợp tác</h2>
          <p className="mt-3 text-muted">
            Bạn muốn trao đổi về bài viết, mời viết bài, hay hợp tác làm sản phẩm cùng MST Software? Để lại lời nhắn,
            mình sẽ phản hồi sớm.
          </p>
          <SocialLinks className="mt-5" />
        </div>
        <ContactForm />
      </div>
    </section>
  );
}
