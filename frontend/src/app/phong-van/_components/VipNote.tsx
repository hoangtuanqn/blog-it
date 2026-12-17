import Link from 'next/link';

/** Một dòng mời nâng cấp ở chỗ tính năng chỉ dành cho VIP. */
export function VipNote({ to, className = '' }: { to: string; className?: string }) {
  return (
    <p className={`rounded-2xl border border-sun bg-sun/15 px-4 py-3 text-sm ${className}`}>
      Vui lòng{' '}
      <Link href="/phong-van/bang-gia" className="font-bold underline">
        nâng cấp VIP
      </Link>{' '}
      để {to}.
    </p>
  );
}
