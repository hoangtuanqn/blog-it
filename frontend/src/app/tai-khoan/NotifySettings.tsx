'use client';

import { useState } from 'react';
import { useNotify, useSaveNotify, useTags } from '@/hooks/useAccount';
import { toast } from '@/lib/toast';

const iconProps = {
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
  <svg {...iconProps} width={13} height={13} strokeWidth={3} aria-hidden>
    <path d="M20 6 9 17l-5-5" />
  </svg>
);

function NotifySwitch({ isOn, onToggle }: { isOn: boolean; onToggle: () => void }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={isOn}
      aria-label="Bật thông báo bài mới"
      onClick={onToggle}
      className={`relative h-6 w-11 shrink-0 rounded-full transition ${isOn ? 'bg-accent' : 'bg-line'}`}
    >
      <span
        className={`absolute left-0.5 top-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform ${isOn ? 'translate-x-5' : ''}`}
      />
    </button>
  );
}

type TopicPickerProps = {
  tagNames: string[];
  selected: string[];
  onChange: (selected: string[]) => void;
};

function TopicPicker({ tagNames, selected, onChange }: TopicPickerProps) {
  const isAllSelected = tagNames.length > 0 && selected.length === tagNames.length;
  const handleToggle = (name: string) =>
    onChange(selected.includes(name) ? selected.filter((x) => x !== name) : [...selected, name]);

  return (
    <div className="mt-4">
      <div className="flex items-center justify-between text-sm text-muted">
        <span>Chủ đề{selected.length ? ` · đã chọn ${selected.length}` : ''}</span>
        <button
          type="button"
          onClick={() => onChange(isAllSelected ? [] : tagNames)}
          className="text-accent hover:underline"
        >
          {isAllSelected ? 'Bỏ chọn hết' : 'Chọn tất cả'}
        </button>
      </div>
      <div className="mt-2 flex flex-wrap gap-2">
        {tagNames.map((name) => {
          const isSelected = selected.includes(name);
          return (
            <button
              key={name}
              type="button"
              aria-pressed={isSelected}
              onClick={() => handleToggle(name)}
              className={`inline-flex items-center gap-1 rounded-full border px-3 py-1 text-sm transition ${isSelected ? 'border-accent text-accent' : 'border-line text-muted hover:border-accent hover:text-accent'}`}
            >
              {isSelected && <Check />}
              {name}
            </button>
          );
        })}
      </div>
      {!selected.length && <p className="mt-2 text-sm text-muted">Chọn ít nhất một chủ đề để nhận thông báo.</p>}
    </div>
  );
}

const sortedKey = (topics: string[]) => topics.slice().sort().join();

export function NotifySettings() {
  const { data: settings } = useNotify();
  const { data: tagData } = useTags();
  const tagNames = (tagData ?? []).map((t) => t.name);
  const saveNotify = useSaveNotify();
  const isSaving = saveNotify.isPending;
  const [draftEnabled, setDraftEnabled] = useState<boolean | null>(null);
  const [draftTopics, setDraftTopics] = useState<string[] | null>(null);
  const isEnabled = draftEnabled ?? settings?.status !== 'off';
  const topics = draftTopics ?? settings?.topics ?? [];

  const resetDraft = () => {
    setDraftEnabled(null);
    setDraftTopics(null);
  };

  function handleSave() {
    saveNotify.mutate(
      { enabled: isEnabled, topics },
      {
        onSuccess: () => {
          resetDraft();
          toast(!isEnabled ? 'Đã tắt thông báo' : 'Đã bật, bài mới sẽ được gửi vào sáng thứ Hai');
        },
        onError: (e) => toast(e.message),
      },
    );
  }

  if (!settings) return null;

  const isDirty = isEnabled !== (settings.status !== 'off') || sortedKey(topics) !== sortedKey(settings.topics);

  return (
    <section aria-label="Thông báo bài mới" className="mt-12">
      <h2 className="text-xl font-bold">Nhận bài mới qua email</h2>
      <div className="mt-3 flex items-center justify-between gap-4">
        <p className="text-sm text-muted">
          Mỗi tuần tối đa một email về bài mới theo chủ đề bạn chọn, gửi tới {settings.email}. Hủy bất cứ lúc nào.
        </p>
        <NotifySwitch isOn={isEnabled} onToggle={() => setDraftEnabled(!isEnabled)} />
      </div>

      {isEnabled && <TopicPicker tagNames={tagNames} selected={topics} onChange={setDraftTopics} />}

      <div className="mt-4 flex items-center gap-3">
        {isDirty && (
          <>
            <button
              type="button"
              onClick={handleSave}
              disabled={isSaving || (isEnabled && !topics.length)}
              aria-busy={isSaving}
              className="rounded-full bg-accent px-5 py-2 text-sm font-semibold text-onacc"
            >
              {isEnabled ? 'Lưu' : 'Tắt thông báo'}
            </button>
            <button type="button" onClick={resetDraft} disabled={isSaving} className="text-sm text-muted hover:text-fg">
              Hủy thay đổi
            </button>
          </>
        )}
        {!isDirty && settings.status === 'active' && (
          <p className="text-sm text-muted">
            Đang bật cho {settings.topics.length} chủ đề, email gửi vào sáng thứ Hai.
          </p>
        )}
      </div>
    </section>
  );
}
