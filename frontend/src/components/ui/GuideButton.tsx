'use client';

import { useId, useRef } from 'react';

export type GuideSection = { heading: string; text?: string; list?: string[]; steps?: boolean };

export function GuideButton({ label, title, sections }: { label: string; title: string; sections: GuideSection[] }) {
  const ref = useRef<HTMLDialogElement>(null);
  const id = useId();

  return (
    <>
      <button
        type="button"
        aria-haspopup="dialog"
        onClick={() => ref.current?.showModal()}
        className="inline-flex min-h-11 items-center rounded-full bg-white px-4 text-[13px] font-semibold text-gray-900 hover:bg-sun"
      >
        {label}
      </button>
      <dialog
        ref={ref}
        aria-labelledby={id}
        onClick={(e) => e.target === ref.current && ref.current.close()}
        className="m-auto max-h-[85vh] w-[min(92vw,38rem)] overflow-hidden rounded-2xl border border-line bg-bg p-0 text-left text-fg shadow-2xl backdrop:bg-black/50"
      >
        <div className="flex max-h-[85vh] flex-col">
          <div className="flex items-center justify-between gap-3 border-b border-line py-2 pl-5 pr-2">
            <h2 id={id} className="font-display text-lg font-bold">
              {title}
            </h2>
            <button
              type="button"
              aria-label="Đóng hướng dẫn"
              onClick={() => ref.current?.close()}
              className="grid size-11 shrink-0 place-items-center rounded-full border border-field text-fg hover:border-accent hover:bg-card hover:text-accent"
            >
              <svg aria-hidden="true" viewBox="0 0 24 24" className="size-6 fill-none stroke-current stroke-[2.5]">
                <path d="M6 6l12 12M18 6L6 18" strokeLinecap="round" />
              </svg>
            </button>
          </div>
          <div className="overflow-y-auto px-5 pb-6 text-sm leading-relaxed">
            {sections.map(({ heading, text, list, steps }) => {
              const List = steps ? 'ol' : 'ul';
              return (
                <section key={heading} className="mt-5">
                  <h3 className="font-bold">{heading}</h3>
                  {text && <p className="mt-1.5">{text}</p>}
                  {list && (
                    <List className={`mt-1.5 space-y-1 pl-5 ${steps ? 'list-decimal' : 'list-disc'}`}>
                      {list.map((line) => (
                        <li key={line}>{line}</li>
                      ))}
                    </List>
                  )}
                </section>
              );
            })}
          </div>
        </div>
      </dialog>
    </>
  );
}
