import Image from "next/image";
import Link from "next/link";

export function Logo({ className = "" }: { className?: string }) {
  return (
    <Link href="/" aria-label="tuanitz.com – trang chủ" className={className}>
      <Image src="/logo-tuanitz.png" alt="tuanitz.com" width={140} height={35} className="h-8 w-auto dark:hidden" />
      <Image src="/logo-tuanitz-dark.png" alt="" width={140} height={35} className="h-8 w-auto hidden dark:block" />
    </Link>
  );
}
