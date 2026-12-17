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
      <div className="mt-4 flex flex-wrap gap-2">
        {tabs.map((tab) => (
          <button
            key={tab.slug}
            id={tab.slug}
            type="button"
            aria-pressed={tab === active}
            onClick={() => pick(tab.slug)}
            className={`min-h-11 scroll-mt-24 rounded-full border px-4 text-sm font-semibold transition ${tab === active ? 'border-accent bg-accent text-onacc' : 'border-line bg-card hover:border-accent'}`}
          >
            {tab.name} <span className="font-normal opacity-70">{tab.count}</span>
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
