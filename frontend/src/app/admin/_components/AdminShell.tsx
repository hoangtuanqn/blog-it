'use client';

// Bố cục phỏng theo trang quản trị WordPress: thanh trên, menu trái tối màu, vùng nội dung nền xám
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';
import {
  LuFileText,
  LuHouse,
  LuImage,
  LuLayoutDashboard,
  LuMail,
  LuMegaphone,
  LuMenu,
  LuMessageSquare,
  LuPlus,
  LuTags,
  LuUsers,
} from 'react-icons/lu';
import { ThemeToggle } from '@/components/layout/ThemeToggle';
import { Gate } from '@/components/ui/Gate';
import { API_ROUTES } from '@/config/constants';
import { SITE_NAME } from '@/config/site';
import { useAdminData } from '@/hooks/useAdmin';
import type { AdminStats } from '@/lib/types';

type Item = { href: string; label: string; Icon: typeof LuMail; badge?: 'reports' | 'unread' };

const NAV: Item[][] = [
  [{ href: '/admin', label: 'Bảng tin', Icon: LuLayoutDashboard }],
  [
    { href: '/admin/posts', label: 'Bài viết', Icon: LuFileText },
    { href: '/admin/media', label: 'Thư viện', Icon: LuImage },
    { href: '/admin/tags', label: 'Thẻ', Icon: LuTags },
    { href: '/admin/comments', label: 'Bình luận', Icon: LuMessageSquare, badge: 'reports' },
  ],
  [
    { href: '/admin/ads', label: 'Quảng cáo', Icon: LuMegaphone },
    { href: '/admin/messages', label: 'Lời nhắn', Icon: LuMail, badge: 'unread' },
    { href: '/admin/users', label: 'Người dùng', Icon: LuUsers },
  ],
];

const BAR_LINK = 'inline-flex h-11 items-center gap-2 px-3 hover:bg-[#2c3338] hover:text-[#72aee6] lg:h-8';

function Menu({ onNavigate }: { onNavigate: () => void }) {
  const pathname = usePathname();
  const { data: stats } = useAdminData<AdminStats>(API_ROUTES.admin.stats);
  const isActive = (href: string) => (href === '/admin' ? pathname === href : pathname.startsWith(href));

  return (
    <nav aria-label="Quản trị" className="py-2">
      {NAV.map((group, index) => (
        <ul key={index} className="mb-2">
          {group.map(({ href, label, Icon, badge }) => (
            <li key={href}>
              <Link
                href={href}
                onClick={onNavigate}
                aria-current={isActive(href) ? 'page' : undefined}
                className={`flex min-h-11 items-center gap-2 px-3 text-sm lg:min-h-9 ${isActive(href) ? 'bg-[#2271b1] font-semibold text-white' : 'hover:bg-[#2c3338] hover:text-[#72aee6]'}`}
              >
                <Icon aria-hidden="true" className="size-[18px] shrink-0 opacity-70" />
                {label}
                {!!(badge && stats?.[badge]) && (
                  <span className="ml-auto rounded-full bg-[#d63638] px-1.5 text-[11px] font-semibold text-white">
                    {stats[badge]}
                  </span>
                )}
              </Link>
            </li>
          ))}
        </ul>
      ))}
    </nav>
  );
}

export function AdminShell({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = useState(false);

  return (
    <Gate admin>
      {(me) => (
        <div className="wp-admin min-h-dvh pt-11 lg:pt-8 lg:pl-40">
          <header className="fixed inset-x-0 top-0 z-50 flex items-center bg-[#1d2327] text-[13px] text-[#f0f0f1]">
            <button
              type="button"
              aria-label="Mở menu"
              aria-expanded={open}
              onClick={() => setOpen(!open)}
              className={`${BAR_LINK} lg:hidden`}
            >
              <LuMenu aria-hidden="true" className="size-5" />
            </button>
            <Link href="/" className={BAR_LINK}>
              <LuHouse aria-hidden="true" /> {SITE_NAME}
            </Link>
            <Link href="/admin/posts/new" className={BAR_LINK}>
              <LuPlus aria-hidden="true" /> Mới
            </Link>
            <span className="ml-auto truncate px-3">Chào, {me.name}</span>
            <span className="[&_button]:text-[#f0f0f1]">
              <ThemeToggle />
            </span>
          </header>

          {open && (
            <button
              type="button"
              aria-label="Đóng menu"
              onClick={() => setOpen(false)}
              className="fixed inset-0 z-30 bg-black/50 lg:hidden"
            />
          )}
          <aside
            className={`fixed top-11 bottom-0 left-0 z-40 w-52 overflow-y-auto bg-[#1d2327] text-[#f0f0f1] lg:visible lg:top-8 lg:w-40 ${open ? '' : 'invisible max-lg:-translate-x-full'}`}
          >
            <Menu onNavigate={() => setOpen(false)} />
          </aside>

          <main id="main" className="p-3 lg:p-5">
            {children}
          </main>
        </div>
      )}
    </Gate>
  );
}
