'use client';

import { useEffect, useId, useMemo, useRef, useState } from 'react';
import Form from 'next/form';
import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import { searchPosts } from '@/api-requests/posts';
import { useDebounce } from '@/hooks/useDebounce';
import { categoryLabel } from '@/lib/format';
import { useRouter } from 'next/navigation';
import { NewBadge } from '@/components/ui/NewBadge';
import { SparkleIcon } from '@/components/ui/SparkleIcon';
import {
  buildSearchIndex,
  MAX_POST_RESULTS,
  withRankedPosts,
  type SearchData,
  type SearchResults,
} from './searchIndex';
import { useSearchShortcut } from './useSearchShortcut';

type Props = {
  formClassName?: string;
  inputClassName: string;
  shortcut?: boolean;
  data: SearchData;
};

const OPTION_CLASS = 'block rounded-lg px-3 py-2 text-sm hover:bg-card ';

function useCloseOnOutsideClick(ref: React.RefObject<HTMLElement | null>, onOutside: () => void) {
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (!ref.current?.contains(e.target as Node)) onOutside();
    };
    document.addEventListener('click', onClick);
    return () => document.removeEventListener('click', onClick);
  }, [ref, onOutside]);
}

export function SearchBox({ formClassName = '', inputClassName, shortcut, data }: Props) {
  const router = useRouter();
  const listboxId = useId();
  const formRef = useRef<HTMLFormElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const [value, setValue] = useState('');
  const [isOpen, setIsOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);

  const query = value.trim();
  const search = useMemo(() => buildSearchIndex(data), [data]);
  const settled = useDebounce(query);
  const { data: ranked } = useQuery({
    queryKey: ['post-search', settled],
    queryFn: () => searchPosts({ q: settled, limit: MAX_POST_RESULTS }),
    enabled: settled.length >= 2,
  });
  const fresh = settled === query ? ranked?.items : undefined;
  const results = useMemo(() => {
    const local = search(query);
    if (!fresh) return local;
    const hits = fresh.map((p) => ({ title: p.title, category: categoryLabel(p.category), href: `/${p.slug}` }));
    return withRankedPosts(local, hits, query);
  }, [search, query, fresh]);
  const isListVisible = isOpen && query !== '';

  const closeList = () => {
    setIsOpen(false);
    setActiveIndex(-1);
  };
  const optionId = (index: number) => `${listboxId}-${index}`;

  useCloseOnOutsideClick(formRef, () => setIsOpen(false));
  useSearchShortcut(inputRef, Boolean(shortcut));

  function handleKeyDown(e: React.KeyboardEvent) {
    if (!isListVisible) return;
    const count = results.hrefs.length;
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex((activeIndex + 1) % count);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex((activeIndex - 1 + count) % count);
    } else if (e.key === 'Enter' && activeIndex >= 0) {
      e.preventDefault();
      router.push(results.hrefs[activeIndex]);
      closeList();
    } else if (e.key === 'Escape') {
      e.preventDefault();
      closeList();
    }
  }

  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    setValue(e.target.value);
    setIsOpen(true);
    setActiveIndex(-1);
  }

  return (
    <Form ref={formRef} role="search" action="/topics" className={`relative ${formClassName}`}>
      <input
        ref={inputRef}
        id={shortcut ? 'search' : undefined}
        type="search"
        name="q"
        value={value}
        onChange={handleChange}
        onFocus={() => setIsOpen(true)}
        onKeyDown={handleKeyDown}
        placeholder="Tìm bài hoặc vấn đề…"
        aria-label="Tìm kiếm"
        autoComplete="off"
        role="combobox"
        aria-autocomplete="list"
        aria-controls={listboxId}
        aria-expanded={isListVisible}
        aria-activedescendant={activeIndex >= 0 ? optionId(activeIndex) : undefined}
        className={inputClassName}
      />
      {isListVisible && (
        <SearchListbox
          id={listboxId}
          query={query}
          results={results}
          activeIndex={activeIndex}
          optionId={optionId}
          onSelect={closeList}
        />
      )}
    </Form>
  );
}

type ListboxProps = {
  id: string;
  query: string;
  results: SearchResults;
  activeIndex: number;
  optionId: (index: number) => string;
  onSelect: () => void;
};

function SearchListbox({ id, query, results, activeIndex, optionId, onSelect }: ListboxProps) {
  const { posts, topics, hrefs } = results;
  const seeAllIndex = posts.length + topics.length;
  const activeClass = (index: number) => (activeIndex === index ? 'bg-card' : '');

  return (
    <div
      id={id}
      role="listbox"
      className="absolute left-0 top-full z-50 mt-2 w-full min-w-[min(20rem,calc(100vw-2rem))] max-w-[92vw] md:w-[26rem] overflow-hidden rounded-xl border border-line bg-bg shadow-lg shadow-black/10 p-1"
    >
      {posts.length > 0 && <GroupHeading>Bài viết</GroupHeading>}
      {posts.map((post, index) => (
        <Link
          key={post.href}
          id={optionId(index)}
          role="option"
          aria-selected={activeIndex === index}
          href={post.href}
          onClick={onSelect}
          className={OPTION_CLASS + activeClass(index)}
        >
          <span className="block font-medium text-fg">{post.title}</span>
          <span className="text-xs text-muted">{post.category}</span>
        </Link>
      ))}
      {topics.length > 0 && <GroupHeading>Chủ đề</GroupHeading>}
      {topics.map((topic, offset) => {
        const index = posts.length + offset;
        return (
          <Link
            key={topic.name}
            id={optionId(index)}
            role="option"
            aria-selected={activeIndex === index}
            href={topic.href}
            onClick={onSelect}
            className={OPTION_CLASS + activeClass(index)}
          >
            <span className="text-fg">{topic.name}</span>
          </Link>
        );
      })}
      {!posts.length && !topics.length && (
        <p className="px-3 py-4 text-sm text-muted">Không tìm thấy kết quả cho “{query}”. Thử từ khoá khác.</p>
      )}
      <Link
        id={optionId(seeAllIndex)}
        role="option"
        aria-selected={activeIndex === seeAllIndex}
        href={hrefs[seeAllIndex]}
        onClick={onSelect}
        className={OPTION_CLASS + 'mt-1 border-t border-line font-semibold text-accent ' + activeClass(seeAllIndex)}
      >
        <span className="flex items-center gap-2">
          <SparkleIcon className="size-4 shrink-0" />
          <span className="min-w-0 truncate">Xem kết quả và hỏi AI: “{query}”</span>
          <NewBadge />
        </span>
      </Link>
    </div>
  );
}

function GroupHeading({ children }: { children: React.ReactNode }) {
  return <p className="px-3 pt-2 pb-1 font-mono text-xs font-bold uppercase tracking-wider text-muted">{children}</p>;
}
