'use client';

// Bố cục sidebar + topbar phỏng theo TailAdmin (MIT, Copyright (c) 2023 TailAdmin)
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';
import {
  LuExternalLink,
  LuFileText,
  LuImage,
  LuLayoutDashboard,
  LuMail,
  LuMegaphone,
  LuMenu,
  LuMessageSquare,
  LuTags,
  LuUsers,
} from 'react-icons/lu';
import { ThemeToggle } from '@/components/layout/ThemeToggle';
import { Gate } from '@/components/ui/Gate';

const NAV = [
  {
    group: 'Nội dung',
    items: [
      { href: '/admin', label: 'Tổng quan', Icon: LuLayoutDashboard },
      { href: '/admin/posts', label: 'Bài viết', Icon: LuFileText },
      { href: '/admin/media', label: 'Thư viện ảnh', Icon: LuImage },
      { href: '/admin/tags', label: 'Thẻ', Icon: LuTags },
    ],
  },
  {
    group: 'Doanh thu',
    items: [{ href: '/admin/ads', label: 'Quảng cáo', Icon: LuMegaphone }],
  },
  {
    group: 'Người đọc',
    items: [
      { href: '/admin/comments', label: 'Bình luận', Icon: LuMessageSquare },
      { href: '/admin/messages', label: 'Lời nhắn', Icon: LuMail },
      { href: '/admin/users', label: 'Người dùng', Icon: LuUsers },
    ],
  },
];

export function AdminShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const isActive = (href: string) => (href === '/admin' ? pathname === href : pathname.startsWith(href));

  return (
    <Gate admin>
      {(me) => (
        <div className="min-h-dvh bg-card lg:pl-64">
          {open && (
            <button
              type="button"
              aria-label="Đóng menu"
              onClick={() => setOpen(false)}
              className="fixed inset-0 z-40 bg-black/50 lg:hidden"
            />
          )}
          <aside
            className={`fixed inset-y-0 left-0 z-50 w-64 overflow-y-auto border-r border-line bg-bg px-4 py-5 transition-transform lg:visible lg:translate-x-0 ${open ? '' : 'invisible -translate-x-full'}`}
          >
            <Link href="/admin" className="block px-3 font-display text-xl font-extrabold">
              Tuấn IT <span className="text-accent">Admin</span>
            </Link>
            <nav aria-label="Quản trị" className="mt-6 space-y-6">
              {NAV.map((section) => (
                <div key={section.group}>
                  <p className="px-3 text-xs font-semibold uppercase tracking-wider text-muted">{section.group}</p>
                  <ul className="mt-2 space-y-1">
                    {section.items.map(({ href, label, Icon }) => (
                      <li key={href}>
                        <Link
                          href={href}
                          onClick={() => setOpen(false)}
                          aria-current={isActive(href) ? 'page' : undefined}
                          className={`flex min-h-11 items-center gap-3 rounded-lg px-3 text-sm font-medium transition ${isActive(href) ? 'bg-accent/10 text-accent' : 'text-muted hover:bg-card hover:text-fg'}`}
                        >
                          <Icon aria-hidden="true" className="size-5" />
                          {label}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </nav>
          </aside>

          <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b border-line bg-bg px-4">
            <button
              type="button"
              aria-label="Mở menu"
              onClick={() => setOpen(true)}
              className="grid size-11 place-items-center rounded-lg border border-line lg:hidden"
            >
              <LuMenu aria-hidden="true" />
            </button>
            <Link href="/" className="inline-flex min-h-11 items-center gap-2 text-sm text-muted hover:text-accent">
              <LuExternalLink aria-hidden="true" /> Xem blog
            </Link>
            <span className="ml-auto truncate text-sm font-medium">{me.name}</span>
            <ThemeToggle />
          </header>

          <main id="main" className="mx-auto max-w-6xl p-4 lg:p-8">
            {children}
          </main>
        </div>
      )}
    </Gate>
  );
}
