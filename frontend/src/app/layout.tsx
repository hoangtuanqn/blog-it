import type { Metadata, Viewport } from 'next';
import Script from 'next/script';
import { Be_Vietnam_Pro, JetBrains_Mono } from 'next/font/google';
import { BackToTop } from '@/components/layout/BackToTop';
import { CoffeeButton } from '@/components/layout/CoffeeButton';
import { Footer } from '@/components/layout/Footer';
import { BottomNav } from '@/components/layout/BottomNav';
import { Header } from '@/components/layout/Header';
import { HideOnAdmin } from '@/components/layout/HideOnAdmin';
import { ThemeScript } from '@/components/layout/ThemeScript';
import { Toast } from '@/components/ui/Toast';
import { WebMcpTools } from '@/components/layout/WebMcpTools';
import { QueryProvider } from '@/components/providers/QueryProvider';
import { AUTHOR, DEFAULT_OG, GTM_ID, RSS_TYPES, SITE_DESC, SITE_LOCALE, SITE_NAME, SITE_TITLE } from '@/config/site';
import { SITE_URL } from '@/config/env';
import { agentMetaTags } from '@/lib/agentSearch';
import '@/styles/globals.css';

const beVietnam = Be_Vietnam_Pro({
  subsets: ['vietnamese', 'latin'],
  weight: ['400', '500', '600', '700', '800'],
  variable: '--font-be-vietnam',
  display: 'swap',
});
const jetbrains = JetBrains_Mono({
  subsets: ['vietnamese', 'latin'],
  weight: ['500', '700'],
  variable: '--font-jetbrains',
  display: 'swap',
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: SITE_TITLE, template: `%s | ${SITE_NAME}` },
  description: SITE_DESC,
  icons: {
    icon: [
      { url: '/favicon.svg', type: 'image/svg+xml' },
      { url: '/favicon-32.png', sizes: '32x32', type: 'image/png' },
      { url: '/icon-192.png', sizes: '192x192', type: 'image/png' },
    ],
    shortcut: '/favicon.ico',
    apple: '/apple-touch-icon.png',
  },
  publisher: SITE_NAME,
  creator: AUTHOR.name,
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, 'max-image-preview': 'large', 'max-snippet': -1, 'max-video-preview': -1 },
  },
  alternates: { types: RSS_TYPES },
  openGraph: { siteName: SITE_NAME, locale: SITE_LOCALE, type: 'website', images: [DEFAULT_OG] },
  twitter: { card: 'summary_large_image' },
  other: agentMetaTags(),
};

export const viewport: Viewport = { width: 'device-width', initialScale: 1, viewportFit: 'cover' };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="vi" suppressHydrationWarning className={`${beVietnam.variable} ${jetbrains.variable}`}>
      <body className="font-sans antialiased">
        <ThemeScript />
        <HideOnAdmin>
          <Script src={`https://www.googletagmanager.com/gtm.js?id=${GTM_ID}`} strategy="afterInteractive" />
          <Script id="gtm-init" strategy="afterInteractive">
            {`window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
gtag('js', new Date());`}
          </Script>
        </HideOnAdmin>
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-md focus:bg-accent focus:text-onacc focus:px-4 focus:py-2 focus:font-semibold"
        >
          Bỏ qua tới nội dung
        </a>
        <QueryProvider>
          <HideOnAdmin andFocus>
            <Header />
          </HideOnAdmin>
          {children}
          <HideOnAdmin andFocus>
            <Footer />
            <BottomNav />
            <BackToTop />
            <CoffeeButton />
            <WebMcpTools />
          </HideOnAdmin>
          <Toast />
        </QueryProvider>
      </body>
    </html>
  );
}
