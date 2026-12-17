'use client';

import { useEffect, useId, useMemo, useRef, useState } from 'react';
import Form from 'next/form';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

const norm = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd').toLowerCase();
export type SearchData = { posts: { title: string; category: string; slug: string }[]; topics: string[] };

type Props = {
  formClassName?: string;
  inputClassName: string;
  shortcut?: boolean;
  data: SearchData;
};

export function SearchBox({ formClassName = '', inputClassName, shortcut, data }: Props) {
  const router = useRouter();
  const boxId = useId();
  const formRef = useRef<HTMLFormElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const [value, setValue] = useState('');
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);

  const raw = value.trim();
  const POSTS = useMemo(
    () => data.posts.map((p) => ({ t: p.title, c: p.category, slug: p.slug, n: norm(`${p.title} ${p.category}`) })),
    [data],
  );
  const TOPICS = useMemo(() => data.topics.map((t) => ({ t, n: norm(t) })), [data]);
  const items = useMemo(() => {
    const q = norm(raw);
    if (!q) return { posts: [], topics: [], links: [] as { href: string }[] };
    const posts = POSTS.filter((d) => d.n.includes(q)).slice(0, 5);
    const topics = TOPICS.filter((d) => d.n.includes(q)).slice(0, 3);
    const links = [
      ...posts.map((p) => ({ href: p.slug ? `/${p.slug}` : `/topics?q=${encodeURIComponent(p.t)}` })),
      ...topics.map((t) => ({ href: `/tag/${encodeURIComponent(t.t)}` })),
      { href: `/topics?q=${encodeURIComponent(raw)}` },
    ];
    return { posts, topics, links };
  }, [raw, POSTS, TOPICS]);

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (!formRef.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('click', onClick);
    return () => document.removeEventListener('click', onClick);
  }, []);

  useEffect(() => {
    if (!shortcut) return;
    const onKey = (e: KeyboardEvent) => {
      const ctrlK = (e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k';
      if (
        (ctrlK || (e.key === '/' && !/input|textarea|select/i.test(document.activeElement?.tagName ?? ''))) &&
        inputRef.current?.offsetParent
      ) {
        e.preventDefault();
        inputRef.current.focus();
      }
    };
    addEventListener('keydown', onKey);
    return () => removeEventListener('keydown', onKey);
  }, [shortcut]);

  const show = open && raw !== '';
  const close = () => {
    setOpen(false);
    setActive(-1);
  };
  const optId = (i: number) => `${boxId}-${i}`;
  const opt = 'block rounded-lg px-3 py-2 text-sm hover:bg-card ';
  let idx = 0;

  function onKeyDown(e: React.KeyboardEvent) {
    if (!show) return;
    const n = items.links.length;
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActive((active + 1) % n);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActive((active - 1 + n) % n);
    } else if (e.key === 'Enter' && active >= 0) {
      e.preventDefault();
      router.push(items.links[active].href);
      close();
    } else if (e.key === 'Escape') close();
  }

  return (
    <Form ref={formRef} role="search" action="/topics" className={`relative ${formClassName}`}>
      <input
        ref={inputRef}
        id={shortcut ? 'search' : undefined}
        type="search"
        name="q"
        value={value}
        onChange={(e) => {
          setValue(e.target.value);
          setOpen(true);
          setActive(-1);
        }}
        onFocus={() => setOpen(true)}
        onKeyDown={onKeyDown}
        placeholder="Tìm bài viết, chủ đề…"
        aria-label="Tìm kiếm"
        autoComplete="off"
        role="combobox"
        aria-autocomplete="list"
        aria-controls={boxId}
        aria-expanded={show}
        aria-activedescendant={active >= 0 ? optId(active) : undefined}
        className={inputClassName}
      />
      {show && (
        <div
          id={boxId}
          role="listbox"
          className="absolute left-0 top-full z-50 mt-2 w-full min-w-[20rem] max-w-[92vw] md:w-[26rem] overflow-hidden rounded-xl border border-line bg-bg shadow-lg shadow-black/10 p-1"
        >
          {items.posts.length > 0 && <Head>Bài viết</Head>}
          {items.posts.map((p) => {
            const i = idx++;
            return (
              <Link
                key={p.t}
                id={optId(i)}
                role="option"
                aria-selected={active === i}
                href={items.links[i].href}
                onClick={close}
                className={opt + (active === i ? 'bg-card' : '')}
              >
                <span className="block font-medium text-fg">{p.t}</span>
                <span className="text-xs text-muted">{p.c}</span>
              </Link>
            );
          })}
          {items.topics.length > 0 && <Head>Chủ đề</Head>}
          {items.topics.map((t) => {
            const i = idx++;
            return (
              <Link
                key={t.t}
                id={optId(i)}
                role="option"
                aria-selected={active === i}
                href={items.links[i].href}
                onClick={close}
                className={opt + (active === i ? 'bg-card' : '')}
              >
                <span className="text-fg">{t.t}</span>
              </Link>
            );
          })}
          {!items.posts.length && !items.topics.length && (
            <p className="px-3 py-4 text-sm text-muted">Không tìm thấy kết quả cho “{raw}”. Thử từ khoá ngắn hơn.</p>
          )}
          <Link
            id={optId(idx)}
            role="option"
            aria-selected={active === idx}
            href={items.links[idx].href}
            onClick={close}
            className={opt + 'mt-1 border-t border-line font-semibold text-accent ' + (active === idx ? 'bg-card' : '')}
          >
            Xem tất cả kết quả cho “{raw}”
          </Link>
        </div>
      )}
    </Form>
  );
}

function Head({ children }: { children: React.ReactNode }) {
  return <p className="px-3 pt-2 pb-1 font-mono text-xs font-bold uppercase tracking-wider text-muted">{children}</p>;
}
