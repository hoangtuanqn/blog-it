import Image from 'next/image';
import Link from 'next/link';
import { DMCA_ID, IMAGES, MOIT_URL, SITE_DOMAIN } from '@/config/site';
import { categoryHref } from '@/lib/format';
import { getCategories } from '@/lib/api';
import type { NameCount } from '@/lib/types';
import { SocialLinks } from '@/components/ui/SocialLinks';
import { Logo } from './Logo';

type FooterLink = { href: string; label: string };

const CATEGORY_NAMES = ['Backend', 'Frontend', 'DevOps', 'Database', 'AI', 'Architecture'];

const hasPosts = (list: NameCount[]) => (name: string) =>
  list.some((x) => x.name.toLowerCase() === name.toLowerCase() && x.count > 0);

const EXPLORE_LINKS: FooterLink[] = [
  { href: '/', label: 'Bài mới nhất' },
  { href: '/series', label: 'Series' },
  { href: '/topics', label: 'Tất cả chủ đề' },
  { href: '/thuat-ngu', label: 'Thuật ngữ' },
  { href: '/kho-repo', label: 'Kho repo GitHub' },
  { href: '/ai-templates', label: 'AI Templates' },
];

const ABOUT_LINKS: FooterLink[] = [
  { href: '/about', label: 'Giới thiệu' },
  { href: '/about#contact', label: 'Liên hệ' },
  { href: '/about#contact', label: 'Hợp tác' },
  { href: '/ho-tro', label: 'Hỗ trợ' },
  { href: '/tro-nang', label: 'Trợ năng' },
  { href: '/sitemap.xml', label: 'Sitemap' },
  { href: '/feed.xml', label: 'RSS' },
];

const LEGAL_LINKS: FooterLink[] = [
  { href: '/dieu-khoan', label: 'Điều khoản sử dụng' },
  { href: '/chinh-sach-bao-mat', label: 'Chính sách bảo mật' },
  { href: '/chinh-sach-gia', label: 'Chính sách giá' },
  { href: '/chinh-sach-thanh-toan', label: 'Chính sách thanh toán' },
  { href: '/hoan-tien-va-cham-dut-dich-vu', label: 'Hoàn tiền' },
  { href: '/giai-quyet-khieu-nai', label: 'Giải quyết khiếu nại' },
  { href: '/dieu-kien-cung-cap-dich-vu', label: 'Điều kiện dịch vụ' },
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
    <div>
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
      <CompanyInfo />
      <MoitBadge />
    </div>
  );
}

function MoitBadge() {
  return (
    <a
      href={MOIT_URL}
      title="Đã thông báo Bộ Công Thương"
      target="_blank"
      rel="noopener noreferrer"
      className="mt-5 -ml-2.5 block w-fit transition hover:opacity-85 dark:ml-0 dark:rounded-lg dark:bg-white"
    >
      <Image src={IMAGES.moitBadge} alt="Đã thông báo thương mại điện tử với Bộ Công Thương" width={200} height={75} />
    </a>
  );
}

function CompanyInfo() {
  return (
    <address className="mt-5 max-w-xs space-y-1 text-xs not-italic leading-relaxed text-muted">
      <p className="font-semibold text-fg">Cá nhân kinh doanh Phạm Hoàng Tuấn</p>
      <p>MST 051206013092 · Cấp ngày 16/02/2022 tại Thuế cơ sở 3 tỉnh Quảng Ngãi</p>
      <p>Chịu trách nhiệm quản lý: Phạm Hoàng Tuấn</p>
      <p>Khu dân cư 16, Thôn Thạch Trụ Tây, Xã Lân Phong, Tỉnh Quảng Ngãi</p>
      <p>
        <a href="mailto:phamhoangtuanqn@gmail.com" className={LINK_CLASS}>
          phamhoangtuanqn@gmail.com
        </a>
        {' · '}
        <a href="tel:+84812665001" className={LINK_CLASS}>
          0812 665 001
        </a>
      </p>
    </address>
  );
}

function FooterBottomBar() {
  return (
    <div className="mt-12 flex flex-col items-center gap-3 border-t border-line pt-6 text-xs text-muted sm:flex-row sm:justify-between">
      <p>© 2026 tuanitz.com · Bảo lưu mọi quyền.</p>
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
  );
}

export async function Footer() {
  const [categories] = await Promise.all([getCategories()]);
  const categoryLinks = CATEGORY_NAMES.filter(hasPosts(categories)).map((name) => ({
    href: categoryHref(name),
    label: name,
  }));
  return (
    <footer className="border-t border-line bg-card/50">
      <div className="max-w-7xl mx-auto px-4 pt-14 pb-8">
        <div className="grid grid-cols-2 gap-x-6 gap-y-10 md:gap-10 lg:grid-cols-[1.7fr_repeat(4,1fr)]">
          <FooterBrand />
          <FooterColumn title="Danh mục" links={categoryLinks} />
          <FooterColumn title="Khám phá" links={EXPLORE_LINKS} />
          <FooterColumn title="Về blog" links={ABOUT_LINKS} />
          <FooterColumn title="Chính sách" links={LEGAL_LINKS} />
        </div>
        <FooterBottomBar />
      </div>
    </footer>
  );
}
