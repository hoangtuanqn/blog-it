import Image from 'next/image';
import Link from 'next/link';
import { IMAGES, SITE_DOMAIN } from '@/config/site';

export function Logo({ className = '' }: { className?: string }) {
  return (
    <Link href="/" aria-label={`${SITE_DOMAIN} – trang chủ`} className={`block w-fit -ml-2 ${className}`}>
      <Image src={IMAGES.logo} alt={SITE_DOMAIN} width={140} height={35} className="h-8 w-auto dark:hidden" />
      <Image src={IMAGES.logoDark} alt="" width={140} height={35} className="h-8 w-auto hidden dark:block" />
    </Link>
  );
}
