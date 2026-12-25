'use client';

import Link from 'next/link';
import { usePathname, useSearchParams } from 'next/navigation';
import { Suspense, useState, type ReactNode } from 'react';
import { Gate } from '@/components/ui/Gate';
import { API_ROUTES } from '@/config/constants';
import { SITE_NAME } from '@/config/site';
import { useAdminData } from '@/hooks/useAdmin';
import type { AdminStats, Me } from '@/lib/types';
import { Icon } from './ui';

type Entry = {
  href: string;
  label: string;
  icon: string;
  badge?: 'reports' | 'unread' | 'feedback';
  children?: { href: string; label: string }[];
};

const MENU: (Entry | 'separator')[] = [
  { href: '/admin', label: 'Bảng tin', icon: 'dashboard' },
  'separator',
  {
    href: '/admin/posts',
    label: 'Bài viết',
    icon: 'admin-post',
    children: [
      { href: '/admin/posts', label: 'Tất cả bài viết' },
      { href: '/admin/posts/new', label: 'Viết bài mới' },
      { href: '/admin/categories', label: 'Chuyên mục' },
      { href: '/admin/tags', label: 'Thẻ' },
    ],
  },
  { href: '/admin/media', label: 'Thư viện', icon: 'admin-media' },
  {
    href: '/admin/pages',
    label: 'Trang',
    icon: 'admin-page',
    children: [
      { href: '/admin/pages', label: 'Tất cả các trang' },
      { href: '/admin/pages/new', label: 'Thêm trang mới' },
    ],
  },
  { href: '/admin/comments', label: 'Bình luận', icon: 'admin-comments', badge: 'reports' },
  'separator',
  { href: '/admin/ads', label: 'Quảng cáo', icon: 'megaphone' },
  { href: '/admin/feedback', label: 'Phỏng vấn thử', icon: 'microphone', badge: 'feedback' },
  { href: '/admin/messages', label: 'Lời nhắn', icon: 'email', badge: 'unread' },
  { href: '/admin/users', label: 'Người dùng', icon: 'admin-users' },
  { href: '/admin/orders', label: 'Đơn VIP', icon: 'cart' },
  { href: '/admin/repos', label: 'Repo mới', icon: 'star-filled' },
];

function Menu({ onNavigate }: { onNavigate: () => void }) {
  const pathname = usePathname();
  const { data: stats } = useAdminData<AdminStats>(API_ROUTES.admin.stats);
  const within = (href: string) => (href === '/admin' ? pathname === href : pathname.startsWith(href));

  return (
    <ul id="adminmenu">
      {MENU.map((entry, index) => {
        if (entry === 'separator') return <li key={index} className="separator" aria-hidden="true" />;
        const { href, label, icon, badge, children } = entry;
        const current = within(href) || !!children?.some((child) => within(child.href));
        return (
          <li key={href} className={current ? 'current' : undefined}>
            <Link href={href} onClick={onNavigate} className="menu-top" title={label}>
              <Icon name={icon} />
              <span className="menu-label">{label}</span>
              {!!(badge && stats?.[badge]) && <span className="awaiting-mod">{stats[badge]}</span>}
            </Link>
            {children && (
              <ul className="wp-submenu">
                {children.map((child) => (
                  <li key={child.href}>
                    <Link
                      href={child.href}
                      onClick={onNavigate}
                      aria-current={pathname === child.href ? 'page' : undefined}
                    >
                      {child.label}
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </li>
        );
      })}
    </ul>
  );
}

function AdminBar({ me, onToggle }: { me: Me; onToggle: () => void }) {
  const { data: stats } = useAdminData<AdminStats>(API_ROUTES.admin.stats);
  return (
    <header id="wpadminbar">
      <button type="button" aria-label="Mở menu" onClick={onToggle} className="ab-item min-[783px]:!hidden">
        <Icon name="menu" />
      </button>
      <Link href="/" className="ab-item" title="Xem blog">
        <Icon name="admin-home" /> {SITE_NAME}
      </Link>
      <Link href="/admin/comments" className="ab-item" title="Bình luận">
        <Icon name="admin-comments" /> {stats?.comments ?? 0}
      </Link>
      <div className="ab-menu">
        <Link href="/admin/posts/new" className="ab-item">
          <Icon name="plus" /> <span className="max-sm:hidden">Mới</span>
        </Link>
        <div className="ab-sub">
          <Link href="/admin/posts/new">Bài viết</Link>
          <Link href="/admin/media">Tệp</Link>
          <Link href="/admin/pages/new">Trang</Link>
        </div>
      </div>
      <div className="ab-menu ml-auto">
        <Link href="/tai-khoan" className="ab-item">
          <span className="max-sm:hidden">Chào, {me.name}</span>
          <span className="ab-avatar">
            {me.picture ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={me.picture} alt="" referrerPolicy="no-referrer" />
            ) : (
              me.name.charAt(0)
            )}
          </span>
        </Link>
        <div className="ab-sub !left-auto right-0">
          <Link href="/tai-khoan">Hồ sơ</Link>
          <Link href="/">Xem blog</Link>
        </div>
      </div>
    </header>
  );
}

/** Mỗi lần đổi đường dẫn thì dựng lại lớp phủ để hiệu ứng chạy lại, cho người dùng kịp thấy trang đã đổi. */
function PageReload() {
  const at = `${usePathname()}?${useSearchParams()}`;
  return <div key={at} className="wp-loading" aria-hidden="true" />;
}

export function AdminShell({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const [folded, setFolded] = useState(false);

  return (
    <Gate admin>
      {(me) => (
        <div className={`wp-admin ${folded ? 'folded' : ''}`}>
          <AdminBar me={me} onToggle={() => setOpen(!open)} />
          <nav id="adminmenuwrap" aria-label="Quản trị" className={open ? 'open' : undefined}>
            <Menu onNavigate={() => setOpen(false)} />
            <button
              type="button"
              id="collapse-button"
              aria-label="Thu gọn menu"
              aria-pressed={folded}
              onClick={() => setFolded(!folded)}
            >
              <Icon name="admin-collapse" />
              <span className="menu-label">Thu gọn menu</span>
            </button>
          </nav>
          <div id="wpcontent">
            <main id="wpbody">
              <Suspense>
                <PageReload />
              </Suspense>
              <Suspense>{children}</Suspense>
            </main>
          </div>
        </div>
      )}
    </Gate>
  );
}
