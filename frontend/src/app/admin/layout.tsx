import type { Metadata } from 'next';
import { AdminShell } from './_components/AdminShell';
import './admin.css';

export const metadata: Metadata = {
  title: { default: 'Quản trị', template: '%s | Quản trị' },
  robots: { index: false, follow: false },
};

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return <AdminShell>{children}</AdminShell>;
}
