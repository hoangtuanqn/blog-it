type Props = {
  name: string;
  src: string;
  vip?: boolean;
  /** Kích thước ảnh. Khung VIP vẽ ra ngoài nên không làm lệch bố cục. */
  className?: string;
  /** Bo góc khi không có khung; khung VIP luôn tròn. */
  shape?: string;
};

export function UserAvatar({ name, src, vip, className = 'h-9 w-9', shape = 'rounded-full' }: Props) {
  const face = `relative h-full w-full ${vip ? 'rounded-full ring-2 ring-bg' : shape}`;
  return (
    <span className={`${className} relative block shrink-0`} title={vip ? `${name} (thành viên VIP)` : undefined}>
      {vip && (
        // ô vuông đang xoay thò góc ra ngoài làm bảng hiện thanh cuộn, nên cắt trong một khung tròn đứng yên
        <span className="absolute -inset-1 overflow-hidden rounded-full">
          <span className="vip-ring block h-full w-full rounded-full motion-safe:animate-[spin_4s_linear_infinite]" />
        </span>
      )}
      {src ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={src} alt="" referrerPolicy="no-referrer" className={`${face} object-cover`} />
      ) : (
        <span aria-hidden="true" className={`${face} grid place-items-center bg-card font-semibold uppercase`}>
          {name.charAt(0)}
        </span>
      )}
      {vip && (
        <span className="absolute -right-1.5 -bottom-1 grid h-4 w-4 place-items-center rounded-full bg-sun text-onsun ring-2 ring-bg">
          <svg viewBox="0 0 24 24" fill="currentColor" className="h-2.5 w-2.5" aria-hidden="true">
            <path d="M3 7l5 4 4-7 4 7 5-4-2 12H5L3 7z" />
          </svg>
          <span className="sr-only">Thành viên VIP</span>
        </span>
      )}
    </span>
  );
}
