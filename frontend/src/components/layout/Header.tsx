import { PAGE_SIZE } from '@/config/constants';
import Link from 'next/link';
import { getCategories, getPosts, getTags } from '@/lib/api';
import { categoryLabel } from '@/lib/format';
import { AuthButton } from './AuthButton';
import { Logo } from './Logo';
import { MainNav } from './MainNav';
import { MobileNav } from './MobileNav';
import { SavedCount } from './SavedCount';
import { SearchBox } from './SearchBox';
import { ThemeToggle } from './ThemeToggle';

export async function Header() {
  const [categories, tags, { items }] = await Promise.all([
    getCategories(),
    getTags(),
    getPosts({ limit: PAGE_SIZE.header }),
  ]);
  const search = {
    posts: items.map((p) => ({ title: p.title, category: categoryLabel(p.category), slug: p.slug })),
    topics: tags.map((t) => t.name),
  };
  return (
    <header className="sticky top-0 z-30 bg-bg/90 backdrop-blur border-b border-line">
      <div className="max-w-7xl mx-auto px-4 h-16 flex items-center gap-3 sm:gap-4">
        <Logo className="shrink-0 mr-2" />
        <MainNav categories={categories} />
        <SearchBox
          data={search}
          shortcut
          formClassName="ml-auto hidden md:block"
          inputClassName="w-40 lg:w-60 xl:w-48 rounded-full bg-card border border-field px-4 py-2 text-sm outline-none focus:border-accent"
        />
        <ThemeToggle />
        <Link
          href="/saved"
          aria-label="Bài đã lưu"
          className="relative hidden lg:grid w-9 h-9 place-items-center rounded-full text-muted hover:text-fg hover:bg-card"
        >
          <svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M6 3h12v18l-6-4-6 4V3Z" />
          </svg>
          <SavedCount />
        </Link>
        <AuthButton />
        <MobileNav part="button" />
      </div>
      <MobileNav part="panel" search={search} />
    </header>
  );
}
