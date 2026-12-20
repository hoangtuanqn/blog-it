import { PAGE_SIZE } from '@/config/constants';
import Link from 'next/link';
import { getCategories, getPosts, getTags } from '@/lib/api';
import { categoryLabel } from '@/lib/format';
import { AuthButton } from './AuthButton';
import { CategoryNav } from './CategoryNav';
import { Logo } from './Logo';
import { MainNav } from './MainNav';
import { MobileNav } from './MobileNav';
import { SavedCount } from './SavedCount';
import { SearchBox } from './SearchBox';
import { SiteMenu, SiteMenuButton } from './SiteMenu';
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
  // chỉ hàng chuyên mục được ghim; hàng logo phải nằm trên nó để menu xổ xuống không bị che
  return (
    <>
      <header className="relative z-[31] bg-bg border-b border-line">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center gap-2 sm:gap-4">
          <SiteMenuButton className="-ml-2 lg:hidden" />
          <Logo className="shrink-0 mr-auto lg:mr-4" />
          <MainNav />
          <SearchBox
            data={search}
            shortcut
            formClassName="hidden md:block lg:ml-auto"
            inputClassName="w-48 lg:w-36 xl:w-72 rounded-full bg-card border border-field px-4 py-2 text-sm outline-none focus:border-accent"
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
      <div id="catnav" className="sticky top-0 z-30 bg-bg/95 backdrop-blur border-b border-line">
        <CategoryNav categories={categories} />
      </div>
      <SiteMenu categories={categories} />
    </>
  );
}
