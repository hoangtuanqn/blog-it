import Image from 'next/image';
import { AUTHOR, IMAGES } from '@/config/site';

export function Avatar({ className = 'w-9 h-9' }: { className?: string }) {
  return (
    <span className={`${className} shrink-0 overflow-hidden rounded-full ring-1 ring-line bg-card`}>
      <Image
        src={IMAGES.avatarSm}
        alt={`Ảnh đại diện của ${AUTHOR.name}`}
        width={256}
        height={256}
        className="w-full h-full object-cover dark:hidden"
      />
      <Image
        src={IMAGES.avatarDarkSm}
        alt={`Ảnh đại diện của ${AUTHOR.name}`}
        width={256}
        height={256}
        className="w-full h-full object-cover hidden dark:block"
      />
    </span>
  );
}
