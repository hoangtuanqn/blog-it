import Link from 'next/link';

type Props = { heading: string; links: { href: string; title: string }[] };

/** Danh sách link liên quan; data-nosnippet để Google không lấy tiêu đề trang khác làm mô tả trang này. */
export function LinkList({ heading, links }: Props) {
  if (!links.length) return null;
  return (
    <nav aria-label={heading} className="mt-10" data-nosnippet="">
      <h2 className="font-display text-lg font-bold">{heading}</h2>
      <ul className="mt-3 divide-y divide-line rounded-2xl border border-line">
        {links.map((link) => (
          <li key={link.href}>
            <Link
              href={link.href}
              prefetch={false}
              className="block min-h-11 px-4 py-3 text-sm font-medium hover:text-accent"
            >
              {link.title}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
