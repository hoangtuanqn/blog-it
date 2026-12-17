import Link from 'next/link';
import { LockIcon } from './ui';

// độ dài dòng giả, chỉ để tạo hình khối chữ phía sau lớp mờ
const FAKE_LINES = [96, 88, 92, 64, 94, 82, 90, 58, 87, 95, 72, 91, 84, 46];

/** Ổ khóa đặt gần mép trên của khối mờ để khách thấy ngay ở màn hình đầu, không cần cuộn. */
export function Paywall() {
  return (
    <div className="paywall relative mt-3">
      <div
        className="space-y-3.5 py-1 blur-[5px] select-none [mask-image:linear-gradient(to_bottom,rgb(0_0_0/0.75),rgb(0_0_0/0.3)_45%,transparent_92%)]"
        aria-hidden="true"
      >
        {FAKE_LINES.map((width, i) => (
          <div key={i} className="h-3 rounded bg-fg/20" style={{ width: `${width}%` }} />
        ))}
      </div>
      <div className="absolute inset-0 flex flex-col items-center pt-4 text-center">
        <span className="grid h-12 w-12 place-items-center rounded-full bg-sun text-onsun">
          <LockIcon className="h-6 w-6" />
        </span>
        <p className="mt-3 font-display text-lg font-bold">Phần còn lại dành cho VIP</p>
        <Link
          href="/phong-van/bang-gia"
          className="mt-3 flex min-h-11 items-center rounded-full bg-accent px-8 font-semibold text-onacc transition hover:opacity-90"
        >
          Nâng cấp VIP
        </Link>
      </div>
    </div>
  );
}
