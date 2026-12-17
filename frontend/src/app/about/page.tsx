import type { Metadata } from 'next';
import { jsonLdString, pageMetadata, siteJsonLd } from '@/lib/seo';
import { AboutHero } from './AboutHero';
import { ContactSection } from './ContactSection';
import { JourneyCard } from './JourneyCard';
import { WritingCard } from './WritingCard';

const DESC =
  'Tuấn – Software Engineer, Founder MST Software. Sinh viên năm 2 Đại học FPT, tốt nghiệp loại xuất sắc FPT Aptech (2024–2026).';

export const metadata: Metadata = pageMetadata({ title: 'Về mình', description: DESC, path: '/about' });

export default function AboutPage() {
  return (
    <main id="main" className="max-w-6xl mx-auto px-4 pb-20">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdString(siteJsonLd()) }} />
      <AboutHero />
      <div className="grid gap-6 md:grid-cols-2">
        <JourneyCard />
        <WritingCard />
      </div>
      <ContactSection />
    </main>
  );
}
