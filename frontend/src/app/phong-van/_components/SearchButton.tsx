'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import { searchQuestions } from '@/api-requests/interview';
import { useDebounce } from '@/hooks/useDebounce';
import { useModalDialog } from '@/hooks/useModalDialog';
import { LevelBadge, LockIcon, SearchIcon } from './ui';

export function SearchButton({ big = false }: { big?: boolean }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-haspopup="dialog"
        aria-label={big ? undefined : 'Tìm câu hỏi'}
        className={
          big
            ? 'flex min-h-14 w-full items-center gap-3 rounded-2xl border border-line bg-bg px-5 text-left text-muted shadow-lg shadow-black/5 transition hover:border-accent'
            : 'flex min-h-11 min-w-11 shrink-0 items-center justify-center gap-2 rounded-full border border-line bg-card px-3 text-sm md:px-4 text-muted transition hover:border-accent hover:text-fg'
        }
      >
        <SearchIcon />
        <span className={big ? 'min-w-0 flex-1 truncate' : 'hidden md:inline'}>
          {big ? 'Tìm câu hỏi: goroutine, channel, context...' : 'Tìm câu hỏi'}
        </span>
      </button>
      {open && <SearchDialog onClose={() => setOpen(false)} />}
    </>
  );
}

function SearchDialog({ onClose }: { onClose: () => void }) {
  const ref = useModalDialog(true);
  const [text, setText] = useState('');
  const q = useDebounce(text.trim());
  const { data, isError } = useQuery({
    queryKey: ['interview-search', q],
    queryFn: () => searchQuestions(q),
    enabled: q.length >= 2,
  });
  const note = 'px-5 py-8 text-center text-sm text-muted';

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      onClick={(e) => e.target === ref.current && onClose()}
      aria-label="Tìm câu hỏi phỏng vấn"
      className="mx-auto mt-[10vh] w-[min(94vw,40rem)] overflow-hidden rounded-2xl border border-line bg-bg p-0 text-fg shadow-2xl backdrop:bg-black/50 backdrop:backdrop-blur-sm"
    >
      <form
        action="/phong-van/tim-kiem"
        className="flex items-center gap-3 border-b-2 border-line px-5 focus-within:border-accent"
      >
        <SearchIcon />
        <input
          type="search"
          name="q"
          autoFocus
          maxLength={100}
          value={text}
          onChange={(e) => setText(e.target.value)}
          aria-label="Từ khóa"
          placeholder="Gõ từ khóa rồi chọn câu hỏi"
          className="min-h-14 min-w-0 flex-1 bg-transparent outline-none focus-visible:outline-none"
        />
        <button type="button" onClick={onClose} className="min-h-11 px-2 text-sm text-muted hover:text-fg">
          Đóng
        </button>
      </form>
      <div className="max-h-[60vh] overflow-y-auto" aria-live="polite">
        {q.length < 2 ? (
          <p className={note}>Gõ ít nhất 2 ký tự.</p>
        ) : isError ? (
          <p className={note}>Chưa tìm được, bạn thử lại sau ít phút.</p>
        ) : !data ? (
          <p className={note}>Đang tìm...</p>
        ) : data.items.length === 0 ? (
          <p className={note}>Không có câu nào chứa “{q}”. Thử từ ngắn hơn.</p>
        ) : (
          <>
            <ul>
              {data.items.slice(0, 8).map((item) => (
                <li key={item.id}>
                  <Link
                    href={`/phong-van/${item.path}`}
                    prefetch={false}
                    onClick={onClose}
                    className="flex items-center gap-3 px-5 py-3 transition hover:bg-card focus-visible:bg-card"
                  >
                    <span className="min-w-0 flex-1">
                      <span className="block text-sm font-medium">{item.title}</span>
                      <span className="mt-1 flex items-center gap-2 text-xs text-muted">
                        <LevelBadge level={item.level} />
                        {item.setName}
                      </span>
                    </span>
                    {item.locked && (
                      <span className="text-muted">
                        <LockIcon />
                        <span className="sr-only">VIP</span>
                      </span>
                    )}
                  </Link>
                </li>
              ))}
            </ul>
            <Link
              href={`/phong-van/tim-kiem?q=${encodeURIComponent(q)}`}
              onClick={onClose}
              className="block border-t border-line px-5 py-4 text-center text-sm font-semibold text-accent hover:bg-card"
            >
              Xem tất cả {data.total} kết quả
            </Link>
          </>
        )}
      </div>
    </dialog>
  );
}
