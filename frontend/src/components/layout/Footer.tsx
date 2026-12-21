import Link from 'next/link';
import { DMCA_ID, SITE_DOMAIN } from '@/config/site';
import { categoryHref } from '@/lib/format';
import { getCategories, getTags } from '@/lib/api';
import type { NameCount } from '@/lib/types';
import { SocialLinks } from '@/components/ui/SocialLinks';
import { Logo } from './Logo';

type FooterLink = { href: string; label: string };

const CATEGORY_NAMES = ['Backend', 'Frontend', 'DevOps', 'Database', 'AI', 'Architecture'];
const TOPIC_NAMES = ['REST API', 'Docker', 'PostgreSQL', 'Redis', 'Kubernetes'];

const hasPosts = (list: NameCount[]) => (name: string) =>
  list.some((x) => x.name.toLowerCase() === name.toLowerCase() && x.count > 0);

const EXPLORE_LINKS: FooterLink[] = [
  { href: '/', label: 'Bài mới nhất' },
  { href: '/series', label: 'Series' },
  { href: '/topics', label: 'Tất cả chủ đề' },
  { href: '/thuat-ngu', label: 'Thuật ngữ' },
  { href: '/kho-repo', label: 'Kho repo GitHub' },
  { href: '/ai-templates', label: 'AI Templates' },
  { href: '/about', label: 'Về mình' },
];

const ABOUT_LINKS: FooterLink[] = [
  { href: '/about', label: 'Giới thiệu' },
  { href: '/about#contact', label: 'Liên hệ' },
  { href: '/about#contact', label: 'Hợp tác' },
  { href: '/sitemap.xml', label: 'Sitemap' },
  { href: '/feed.xml', label: 'RSS' },
];

const HEADING_CLASS = 'font-mono text-xs font-bold uppercase tracking-[0.18em] text-fg';
const LINK_CLASS = 'hover:text-fg transition';

function FooterLinks({ links }: { links: FooterLink[] }) {
  return links.map(({ href, label }) => (
    <li key={label}>
      <Link href={href} className={LINK_CLASS}>
        {label}
      </Link>
    </li>
  ));
}

function FooterColumn({ title, links }: { title: string; links: FooterLink[] }) {
  return (
    <div className="order-3 md:order-none">
      <h2 className={HEADING_CLASS}>{title}</h2>
      <ul className="mt-4 space-y-2.5 text-sm text-muted">
        <FooterLinks links={links} />
      </ul>
    </div>
  );
}

function FooterBrand() {
  return (
    <div className="col-span-2 order-1 md:col-span-1 md:order-none">
      <Logo />
      <p className="mt-4 max-w-xs text-sm text-muted">
        Ghi chép của một Software Engineer về backend, kiến trúc hệ thống, DevOps và chuyện làm nghề.
      </p>
      <SocialLinks className="mt-5" />
    </div>
  );
}

function FeaturedTopics({ links }: { links: FooterLink[] }) {
  return (
    <div className="col-span-2 order-2 md:col-span-1 md:order-none">
      <h2 className="font-mono text-sm md:text-xs font-bold uppercase tracking-[0.18em] text-fg">Chủ đề nổi bật</h2>
      <ul className="mt-4 grid grid-cols-2 gap-x-6 gap-y-2.5 text-base md:block md:space-y-2.5 md:text-sm text-muted">
        <FooterLinks links={links} />
      </ul>
    </div>
  );
}

const LEGAL_LINKS = [
  { href: '/chinh-sach-bao-mat', label: 'Chính sách bảo mật' },
  { href: '/dieu-khoan', label: 'Điều khoản' },
  { href: '/chinh-sach-gia', label: 'Chính sách giá' },
  { href: '/chinh-sach-thanh-toan', label: 'Thanh toán' },
  { href: '/hoan-tien-va-cham-dut-dich-vu', label: 'Hoàn tiền' },
  { href: '/giai-quyet-khieu-nai', label: 'Khiếu nại' },
  { href: '/dieu-kien-cung-cap-dich-vu', label: 'Điều kiện dịch vụ' },
  { href: '/ho-tro', label: 'Hỗ trợ' },
];

function FooterLegalBar() {
  return (
    <div className="mt-12 pt-6 border-t border-line">
      <p className="mb-4 text-xs text-muted">
        Công ty TNHH MST Software · MST 4300926254 · Khu dân cư 16, Thôn Thạch Trụ Tây, Xã Lân Phong, Tỉnh Quảng Ngãi ·
        tuan@mstsoftware.vn · 0812 665 001
      </p>
      <div className="flex flex-col items-center text-center gap-3 text-xs text-muted sm:flex-row sm:justify-between sm:text-left">
        <p>© 2026 tuanitz.com · Bảo lưu mọi quyền.</p>
        <div className="flex flex-wrap items-center justify-center gap-5">
          {LEGAL_LINKS.map((link) => (
            <Link key={link.href} href={link.href} className="hover:text-fg">
              {link.label}
            </Link>
          ))}
          <Link href="/tro-nang" className="hover:text-fg">
            Trợ năng
          </Link>
          <a
            href={`https://www.dmca.com/site-report/${SITE_DOMAIN}`}
            title="DMCA.com Protection Status"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-11 items-center"
          >
            {/* eslint-disable-next-line @next/next/no-img-element -- badge must be served by dmca.com */}
            <img
              src={`https://images.dmca.com/Badges/dmca-badge-w150-5x1-07.png?ID=${DMCA_ID}`}
              alt="DMCA.com Protection Status"
              width={130}
              height={26}
              loading="lazy"
            />
          </a>
        </div>
      </div>
    </div>
  );
}

export async function Footer() {
  const [categories, tags] = await Promise.all([getCategories(), getTags()]);
  const categoryLinks = CATEGORY_NAMES.filter(hasPosts(categories)).map((name) => ({
    href: categoryHref(name),
    label: name,
  }));
  const topicLinks = [
    ...TOPIC_NAMES.filter(hasPosts(tags)).map((name) => ({ href: `/tag/${name}`, label: name })),
    { href: '/topics', label: 'Tất cả chủ đề →' },
  ];
  return (
    <footer className="border-t border-line bg-card/50">
      <div className="max-w-7xl mx-auto px-4 pt-14 pb-8">
        <div className="grid grid-cols-2 gap-x-6 gap-y-10 md:gap-10 lg:grid-cols-[1.6fr_1fr_1fr_1fr_1fr]">
          <FooterBrand />
          <FooterColumn title="Danh mục" links={categoryLinks} />
          <FeaturedTopics links={topicLinks} />
          <FooterColumn title="Khám phá" links={EXPLORE_LINKS} />
          <FooterColumn title="Về mình" links={ABOUT_LINKS} />
        </div>
        <FooterLegalBar />
      </div>
    </footer>
  );
}
