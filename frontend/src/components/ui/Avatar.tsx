import Image from "next/image";

/** Avatar tròn sáng/tối. */
export function Avatar({ className = "w-9 h-9" }: { className?: string }) {
  return (
    <span className={`${className} shrink-0 overflow-hidden rounded-full ring-1 ring-line bg-card`}>
      <Image src="/avatar-light-sm.webp" alt="Ảnh đại diện của Tuấn" width={256} height={256} className="w-full h-full object-cover dark:hidden" />
      <Image src="/avatar-dark-sm.webp" alt="Ảnh đại diện của Tuấn" width={256} height={256} className="w-full h-full object-cover hidden dark:block" />
    </span>
  );
}
