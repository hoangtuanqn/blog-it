import type { Metadata } from 'next';
import { AUTHOR } from '@/config/site';
import { jsonLdString, pageMetadata, siteJsonLd } from '@/lib/seo';
import { AboutHero } from './AboutHero';
import { ContactSection } from './ContactSection';
import { JourneyCard } from './JourneyCard';
import { WritingCard } from './WritingCard';

export const metadata: Metadata = pageMetadata({ title: 'Về mình', description: AUTHOR.bio, path: '/about' });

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
