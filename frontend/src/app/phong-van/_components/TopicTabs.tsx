'use client';

import { useSyncExternalStore, type ReactNode } from 'react';

type Tab = { slug: string; name: string; count: number; panel: ReactNode };

function subscribe(onChange: () => void) {
  window.addEventListener('hashchange', onChange);
  return () => window.removeEventListener('hashchange', onChange);
}

export function TopicTabs({ tabs }: { tabs: Tab[] }) {
  const hash = useSyncExternalStore(
    subscribe,
    () => window.location.hash.slice(1),
    () => '',
  );
  const active = tabs.find((tab) => tab.slug === hash) ?? tabs[0];

  function pick(slug: string) {
    window.history.replaceState(null, '', `#${slug}`);
    window.dispatchEvent(new HashChangeEvent('hashchange'));
  }

  return (
    <>
      <div className="mt-4 flex gap-x-6 overflow-x-auto border-b border-line lg:flex-wrap">
        {tabs.map((tab) => (
          <button
            key={tab.slug}
            id={tab.slug}
            type="button"
            aria-pressed={tab === active}
            onClick={() => pick(tab.slug)}
            className={`min-h-11 shrink-0 scroll-mt-40 border-b-2 text-sm transition ${tab === active ? 'border-accent font-bold text-fg' : 'border-transparent text-muted hover:text-fg'}`}
          >
            {tab.name} <sup className="tabular-nums">{tab.count}</sup>
          </button>
        ))}
      </div>
      {/* every panel stays in the HTML so crawlers see all set links */}
      {tabs.map((tab) => (
        <div key={tab.slug} hidden={tab !== active}>
          {tab.panel}
        </div>
      ))}
    </>
  );
}
