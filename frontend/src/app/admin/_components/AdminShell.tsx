'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';
import { Gate } from '@/components/ui/Gate';
import { API_ROUTES } from '@/config/constants';
import { SITE_NAME } from '@/config/site';
import { useAdminData } from '@/hooks/useAdmin';
import type { AdminStats, Me } from '@/lib/types';
import { Avatar, Icon } from './ui';

type Entry = {
  href: string;
  label: string;
  icon: string;
  badge?: 'reports' | 'unread';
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
      { href: '/admin/tags', label: 'Thẻ' },
    ],
  },
  { href: '/admin/media', label: 'Thư viện', icon: 'admin-media' },
  { href: '/admin/comments', label: 'Bình luận', icon: 'admin-comments', badge: 'reports' },
  'separator',
  { href: '/admin/ads', label: 'Quảng cáo', icon: 'megaphone' },
  { href: '/admin/messages', label: 'Lời nhắn', icon: 'email', badge: 'unread' },
  { href: '/admin/users', label: 'Người dùng', icon: 'admin-users' },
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
      <Link href="/admin/comments" className="ab-item max-sm:!hidden" title="Bình luận">
        <Icon name="admin-comments" /> {stats?.comments ?? 0}
      </Link>
      <Link href="/admin/posts/new" className="ab-item">
        <Icon name="plus" /> Mới
      </Link>
      <Link href="/tai-khoan" className="ab-item ml-auto" title="Tài khoản">
        <span className="max-sm:hidden">Chào, {me.name}</span>
        <span className="ab-avatar grid place-items-center text-[10px] uppercase text-[#1d2327]">
          {me.picture ? <Avatar name={me.name} src={me.picture} /> : me.name.charAt(0)}
        </span>
      </Link>
    </header>
  );
}

export function AdminShell({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  const [folded, setFolded] = useState(false);

  return (
    <Gate admin>
      {(me) => (
        <div className={`wp-admin ${folded ? 'folded' : ''}`}>
          <AdminBar me={me} onToggle={() => setOpen(!open)} />
          <nav id="adminmenuwrap" aria-label="Quản trị" className={open ? 'open' : undefined}>
            <Menu onNavigate={() => setOpen(false)} />
            <button type="button" id="collapse-button" aria-pressed={folded} onClick={() => setFolded(!folded)}>
              <Icon name="admin-collapse" />
              {!folded && 'Thu gọn menu'}
            </button>
          </nav>
          <div id="wpcontent">
            <main id="wpbody">{children}</main>
          </div>
        </div>
      )}
    </Gate>
  );
}
