import Link from 'next/link';
import { categoryHref } from '@/lib/format';
import { SocialLinks } from '@/components/ui/SocialLinks';
import { Logo } from './Logo';

export function Footer() {
  return (
    <footer className="border-t border-line bg-card/50">
      <div className="max-w-7xl mx-auto px-4 pt-14 pb-8">
        <div className="grid grid-cols-2 gap-x-6 gap-y-10 md:gap-10 lg:grid-cols-[1.6fr_1fr_1fr_1fr_1fr]">
          <div className="col-span-2 order-1 md:col-span-1 md:order-none">
            <Logo />
            <p className="mt-4 max-w-xs text-sm text-muted">
              Ghi chép của một Software Engineer về backend, kiến trúc hệ thống, DevOps và chuyện làm nghề.
            </p>
            <SocialLinks className="mt-5" />
          </div>
          <div className="order-3 md:order-none">
            <h3 className="font-mono text-xs font-bold uppercase tracking-[0.18em] text-fg">Danh mục</h3>
            <ul className="mt-4 space-y-2.5 text-sm text-muted">
              <li>
                <Link href={categoryHref('Backend')} className="hover:text-fg transition">
                  Backend
                </Link>
              </li>
              <li>
                <Link href={categoryHref('Frontend')} className="hover:text-fg transition">
                  Frontend
                </Link>
              </li>
              <li>
                <Link href={categoryHref('DevOps')} className="hover:text-fg transition">
                  DevOps
                </Link>
              </li>
              <li>
                <Link href={categoryHref('Database')} className="hover:text-fg transition">
                  Database
                </Link>
              </li>
              <li>
                <Link href={categoryHref('AI')} className="hover:text-fg transition">
                  AI
                </Link>
              </li>
              <li>
                <Link href={categoryHref('Architecture')} className="hover:text-fg transition">
                  Architecture
                </Link>
              </li>
            </ul>
          </div>
          <div className="col-span-2 order-2 md:col-span-1 md:order-none">
            <h3 className="font-mono text-sm md:text-xs font-bold uppercase tracking-[0.18em] text-fg">
              Chủ đề nổi bật
            </h3>
            <ul className="mt-4 grid grid-cols-2 gap-x-6 gap-y-2.5 text-base md:block md:space-y-2.5 md:text-sm text-muted">
              <li>
                <Link href={'/tag/REST API'} className="hover:text-fg transition">
                  REST API
                </Link>
              </li>
              <li>
                <Link href={'/tag/Docker'} className="hover:text-fg transition">
                  Docker
                </Link>
              </li>
              <li>
                <Link href={'/tag/PostgreSQL'} className="hover:text-fg transition">
                  PostgreSQL
                </Link>
              </li>
              <li>
                <Link href={'/tag/Redis'} className="hover:text-fg transition">
                  Redis
                </Link>
              </li>
              <li>
                <Link href={'/tag/Kubernetes'} className="hover:text-fg transition">
                  Kubernetes
                </Link>
              </li>
              <li>
                <Link href={'/topics'} className="hover:text-fg transition">
                  Tất cả chủ đề →
                </Link>
              </li>
            </ul>
          </div>
          <div className="order-3 md:order-none">
            <h3 className="font-mono text-xs font-bold uppercase tracking-[0.18em] text-fg">Khám phá</h3>
            <ul className="mt-4 space-y-2.5 text-sm text-muted">
              <li>
                <Link href={'/'} className="hover:text-fg transition">
                  Bài mới nhất
                </Link>
              </li>
              <li>
                <Link href={'/series'} className="hover:text-fg transition">
                  Series
                </Link>
              </li>
              <li>
                <Link href={'/topics'} className="hover:text-fg transition">
                  Tất cả chủ đề
                </Link>
              </li>
              <li>
                <Link href={'/about'} className="hover:text-fg transition">
                  Về mình
                </Link>
              </li>
            </ul>
          </div>
          <div className="order-3 md:order-none">
            <h3 className="font-mono text-xs font-bold uppercase tracking-[0.18em] text-fg">Về mình</h3>
            <ul className="mt-4 space-y-2.5 text-sm text-muted">
              <li>
                <Link href={'/about'} className="hover:text-fg transition">
                  Giới thiệu
                </Link>
              </li>
              <li>
                <Link href={'/about#contact'} className="hover:text-fg transition">
                  Liên hệ
                </Link>
              </li>
              <li>
                <Link href={'/about#contact'} className="hover:text-fg transition">
                  Hợp tác
                </Link>
              </li>
              <li>
                <Link href={'/sitemap.xml'} className="hover:text-fg transition">
                  Sitemap
                </Link>
              </li>
              <li>
                <Link href={'/feed.xml'} className="hover:text-fg transition">
                  RSS
                </Link>
              </li>
            </ul>
          </div>
        </div>
        <div className="mt-12 pt-6 border-t border-line flex flex-col items-center text-center gap-3 text-xs text-muted sm:flex-row sm:items-stretch sm:justify-between sm:text-left">
          <p>© 2026 tuanitz.com · Bảo lưu mọi quyền.</p>
          <div className="flex justify-center gap-5">
            <Link href="/chinh-sach-bao-mat" className="hover:text-fg">
              Chính sách bảo mật
            </Link>
            <Link href="/dieu-khoan" className="hover:text-fg">
              Điều khoản
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
