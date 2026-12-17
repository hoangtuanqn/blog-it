'use client';

import { useState } from 'react';
import { useNotify, useSaveNotify, useTags } from '@/hooks/useAccount';
import { toast } from '@/lib/toast';

const ico = {
  width: 18,
  height: 18,
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 2,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
} as const;
const Check = () => (
  <svg {...ico} width={13} height={13} strokeWidth={3} aria-hidden>
    <path d="M20 6 9 17l-5-5" />
  </svg>
);

export function NotifySettings() {
  const { data: st } = useNotify();
  const { data: tagData } = useTags();
  const tags = tagData ?? [];
  const saveNotify = useSaveNotify();
  const busy = saveNotify.isPending;
  const [draftOn, setOn] = useState<boolean | null>(null);
  const [draftPick, setPick] = useState<string[] | null>(null);
  const on = draftOn ?? st?.status !== 'off';
  const pick = draftPick ?? st?.topics ?? [];
  const resetDraft = () => {
    setOn(null);
    setPick(null);
  };

  function save() {
    saveNotify.mutate(
      { enabled: on, topics: pick },
      {
        onSuccess: () => {
          resetDraft();
          toast(!on ? 'Đã tắt thông báo' : 'Đã bật, bài mới sẽ được gửi vào sáng thứ Hai');
        },
        onError: (e) => toast(e.message),
      },
    );
  }

  if (!st) return null;

  const toggle = (t: string) => setPick(pick.includes(t) ? pick.filter((x) => x !== t) : [...pick, t]);
  const dirty = on !== (st.status !== 'off') || pick.slice().sort().join() !== st.topics.slice().sort().join();
  const allOn = tags.length > 0 && pick.length === tags.length;

  return (
    <section aria-label="Thông báo bài mới" className="mt-12">
      <h2 className="text-xl font-bold">Nhận bài mới qua email</h2>
      <div className="mt-3 flex items-center justify-between gap-4">
        <p className="text-sm text-muted">
          Mỗi tuần tối đa một email về bài mới theo chủ đề bạn chọn, gửi tới {st.email}. Hủy bất cứ lúc nào.
        </p>
        <button
          type="button"
          role="switch"
          aria-checked={on}
          aria-label="Bật thông báo bài mới"
          onClick={() => setOn(!on)}
          className={`relative h-6 w-11 shrink-0 rounded-full transition ${on ? 'bg-accent' : 'bg-line'}`}
        >
          <span
            className={`absolute left-0.5 top-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform ${on ? 'translate-x-5' : ''}`}
          />
        </button>
      </div>

      {on && (
        <div className="mt-4">
          <div className="flex items-center justify-between text-sm text-muted">
            <span>Chủ đề{pick.length ? ` · đã chọn ${pick.length}` : ''}</span>
            <button
              type="button"
              onClick={() => setPick(allOn ? [] : tags.map((t) => t.name))}
              className="text-accent hover:underline"
            >
              {allOn ? 'Bỏ chọn hết' : 'Chọn tất cả'}
            </button>
          </div>
          <div className="mt-2 flex flex-wrap gap-2">
            {tags.map((t) => {
              const sel = pick.includes(t.name);
              return (
                <button
                  key={t.name}
                  type="button"
                  aria-pressed={sel}
                  onClick={() => toggle(t.name)}
                  className={`inline-flex items-center gap-1 rounded-full border px-3 py-1 text-sm transition ${sel ? 'border-accent text-accent' : 'border-line text-muted hover:border-accent hover:text-accent'}`}
                >
                  {sel && <Check />}
                  {t.name}
                </button>
              );
            })}
          </div>
          {!pick.length && <p className="mt-2 text-sm text-muted">Chọn ít nhất một chủ đề để nhận thông báo.</p>}
        </div>
      )}

      <div className="mt-4 flex items-center gap-3">
        {dirty && (
          <>
            <button
              type="button"
              onClick={save}
              disabled={busy || (on && !pick.length)}
              aria-busy={busy}
              className="rounded-full bg-accent px-5 py-2 text-sm font-semibold text-onacc"
            >
              {on ? 'Lưu' : 'Tắt thông báo'}
            </button>
            <button type="button" onClick={resetDraft} disabled={busy} className="text-sm text-muted hover:text-fg">
              Hủy thay đổi
            </button>
          </>
        )}
        {!dirty && st.status === 'active' && (
          <p className="text-sm text-muted">Đang bật cho {st.topics.length} chủ đề, email gửi vào sáng thứ Hai.</p>
        )}
      </div>
    </section>
  );
}
