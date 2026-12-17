'use client';

import Link from 'next/link';
import { useState } from 'react';
import type { Tag } from '@/lib/types';

export function TopicList({ topics, initialQ = '' }: { topics: Tag[]; initialQ?: string }) {
  const [q, setQ] = useState(initialQ);
  const v = q.trim().toLowerCase();
  const shown = topics.filter((t) => t.name.toLowerCase().includes(v));
  const groups = new Map<string, Tag[]>();
  for (const t of shown) groups.set(t.name[0].toUpperCase(), [...(groups.get(t.name[0].toUpperCase()) ?? []), t]);
  const letters = [...new Set(topics.map((t) => t.name[0].toUpperCase()))];

  return (
    <>
      <p className="mt-3 text-muted">{shown.length} chủ đề. Gõ để lọc nhanh, hoặc nhảy tới chữ cái.</p>
      <input
        type="search"
        value={q}
        onChange={(e) => setQ(e.target.value)}
        placeholder="Tìm chủ đề… (vd: docker, redis)"
        aria-label="Tìm chủ đề"
        className="mt-6 w-full max-w-xl rounded-md bg-card border border-line px-4 py-3 outline-none focus:border-accent"
      />
      {!v && (
        <div className="mt-5 flex flex-wrap gap-1.5">
          {letters.map((l) => (
            <a
              key={l}
              href={`#l-${l}`}
              className="w-11 h-11 sm:w-8 sm:h-8 grid place-items-center rounded-md border border-line text-sm font-mono transition hover:border-accent hover:text-accent"
            >
              {l}
            </a>
          ))}
        </div>
      )}
      <div className="mt-8">
        {[...groups].map(([l, list]) => (
          <section
            key={l}
            id={`l-${l}`}
            className="scroll-mt-24 py-6 border-t border-line grid md:grid-cols-[4rem_1fr] gap-4"
          >
            <h2 className="font-display text-3xl font-bold text-accent">{l}</h2>
            <ul className="grid sm:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-2">
              {list.map(({ name: n, count: c }) => (
                <li key={n}>
                  <Link
                    href={`/tag/${encodeURIComponent(n)}`}
                    className="flex min-h-11 sm:min-h-0 items-center justify-between py-1.5 transition hover:text-accent"
                  >
                    <span>{n}</span>
                    <span className="text-muted text-sm">{c}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
      {shown.length === 0 && <p className="mt-10 text-muted">Không có chủ đề nào khớp.</p>}
    </>
  );
}
