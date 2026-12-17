'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';
import { EMOJI_LIST, LANG_LIST, renderComment } from '@/lib/commentMarkdown';

const tool =
  'grid h-8 min-w-8 place-items-center rounded-md px-1.5 text-muted transition hover:bg-accent/10 hover:text-accent';
const svg = {
  width: 16,
  height: 16,
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 2,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
} as const;
const Ico = ({ children }: { children: ReactNode }) => (
  <svg {...svg} aria-hidden>
    {children}
  </svg>
);

const GUIDE: [string, string][] = [
  ['**đậm**  và  *nghiêng*', 'In đậm, in nghiêng'],
  ['`npm install`', 'Code trong dòng'],
  ['```go\nfunc main() {}\n```', 'Khối code, tô màu theo ngôn ngữ (go, js, ts, python, php, sql, bash...)'],
  ['> câu trích dẫn', 'Trích dẫn'],
  ['- mục một\n- mục hai', 'Danh sách'],
  ['[Go](https://go.dev)', 'Liên kết (chỉ http/https)'],
  [':tada:  :+1:  :fire:', 'Emoji bằng mã, hoặc bấm nút 😊'],
];

function Guide({ open, onClose }: { open: boolean; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current;
    if (d && open && !d.open) d.showModal();
    if (d && !open && d.open) d.close();
  }, [open]);
  return (
    <dialog
      ref={ref}
      onClose={onClose}
      onClick={(e) => e.target === ref.current && onClose()}
      aria-label="Hướng dẫn định dạng bình luận"
      className="m-auto w-[min(40rem,calc(100vw-2rem))] rounded-2xl border border-line bg-bg p-0 text-fg shadow-2xl backdrop:bg-black/50"
    >
      <div className="flex items-center justify-between border-b border-line px-5 py-3">
        <h3 className="text-base font-bold">Cách định dạng bình luận</h3>
        <button
          type="button"
          onClick={onClose}
          aria-label="Đóng"
          className="grid h-8 w-8 place-items-center rounded-full text-muted hover:bg-accent/10 hover:text-accent"
        >
          <Ico>
            <path d="M18 6 6 18M6 6l12 12" />
          </Ico>
        </button>
      </div>
      <div className="max-h-[70vh] overflow-y-auto px-5 py-4">
        <p className="mb-3 text-sm text-muted">
          Gõ ký hiệu bên trái, kết quả giống cột bên phải. Bấm các nút trên thanh công cụ nếu không muốn nhớ ký hiệu.
        </p>
        <div className="divide-y divide-line rounded-xl border border-line">
          {GUIDE.map(([src, label]) => (
            <div key={src} className="grid gap-3 px-3 py-2.5 sm:grid-cols-2">
              <div>
                <pre className="whitespace-pre-wrap rounded-md bg-card px-2.5 py-1.5 font-mono text-xs">{src}</pre>
                <p className="mt-1 text-xs text-muted">{label}</p>
              </div>
              <div className="cmt text-sm" dangerouslySetInnerHTML={{ __html: renderComment(src) }} />
            </div>
          ))}
        </div>
        <h4 className="mb-1 mt-5 text-sm font-bold">Ngôn ngữ khối code</h4>
        <p className="mb-2 text-xs text-muted">
          Gõ tên ngôn ngữ ngay sau ba dấu ```. Các ngôn ngữ dưới đây được nhận tên và tô từ khóa, chuỗi, chú thích. Ngôn
          ngữ khác vẫn dùng được, chỉ tô cơ bản.
        </p>
        <ul className="flex flex-wrap gap-1.5">
          {LANG_LIST.map(([k, n]) => (
            <li key={k} className="rounded-md border border-line bg-card px-2 py-1 text-xs">
              <code className="font-mono text-accent">{k}</code> <span className="text-muted">{n}</span>
            </li>
          ))}
        </ul>
        <h4 className="mb-2 mt-5 text-sm font-bold">Phím tắt</h4>
        <ul className="grid gap-2 text-sm sm:grid-cols-3">
          {[
            ['Ctrl + B', 'In đậm'],
            ['Ctrl + I', 'In nghiêng'],
            ['Ctrl + Enter', 'Gửi bình luận'],
          ].map(([k, t]) => (
            <li key={k} className="flex items-center gap-2">
              <kbd className="rounded border border-line bg-card px-1.5 py-0.5 font-mono text-xs">{k}</kbd>
              <span className="text-muted">{t}</span>
            </li>
          ))}
        </ul>
      </div>
    </dialog>
  );
}

export function CommentEditor({
  value,
  onChange,
  onSubmit,
  max,
  placeholder,
  autoFocus,
}: {
  value: string;
  onChange: (v: string) => void;
  onSubmit: () => void;
  max: number;
  placeholder: string;
  autoFocus?: boolean;
}) {
  const ta = useRef<HTMLTextAreaElement>(null);
  const pop = useRef<HTMLDivElement>(null);
  const [preview, setPreview] = useState(false);
  const [emoji, setEmoji] = useState(false);
  const [help, setHelp] = useState(false);

  useEffect(() => {
    if (!emoji) return;
    const out = (e: MouseEvent) => {
      if (!pop.current?.contains(e.target as Node)) setEmoji(false);
    };
    const esc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setEmoji(false);
    };
    document.addEventListener('mousedown', out);
    document.addEventListener('keydown', esc);
    return () => {
      document.removeEventListener('mousedown', out);
      document.removeEventListener('keydown', esc);
    };
  }, [emoji]);

  function wrap(before: string, after = before, hint = '') {
    const el = ta.current!;
    const { selectionStart: a, selectionEnd: b } = el;
    const sel = value.slice(a, b) || hint;
    onChange(value.slice(0, a) + before + sel + after + value.slice(b));
    requestAnimationFrame(() => {
      el.focus();
      el.setSelectionRange(a + before.length, a + before.length + sel.length);
    });
  }
  function insert(t: string) {
    const el = ta.current!;
    const { selectionStart: a, selectionEnd: b } = el;
    onChange(value.slice(0, a) + t + value.slice(b));
    requestAnimationFrame(() => el.setSelectionRange(a + t.length, a + t.length));
  }
  const linePrefix = (p: string) => wrap(`${value && !value.endsWith('\n') ? '\n' : ''}${p}`, '', 'nội dung');

  function onKey(e: React.KeyboardEvent) {
    const mod = e.ctrlKey || e.metaKey;
    if (mod && e.key === 'Enter') {
      e.preventDefault();
      onSubmit();
    } else if (mod && e.key.toLowerCase() === 'b') {
      e.preventDefault();
      wrap('**', '**', 'đậm');
    } else if (mod && e.key.toLowerCase() === 'i') {
      e.preventDefault();
      wrap('*', '*', 'nghiêng');
    }
  }

  const over = value.length > max;
  const near = value.length > max * 0.9;
  return (
    <div className="rounded-xl border border-line bg-bg shadow-sm">
      <div className="flex flex-wrap items-center gap-0.5 border-b border-line px-2 py-1.5">
        <div role="tablist" aria-label="Chế độ" className="mr-2 flex rounded-lg bg-card p-0.5 text-sm">
          {[
            ['Viết', false],
            ['Xem trước', true],
          ].map(([l, v]) => (
            <button
              key={String(l)}
              type="button"
              role="tab"
              aria-selected={preview === v}
              onClick={() => {
                setPreview(v as boolean);
                setEmoji(false);
              }}
              className={`rounded-md px-3 py-1 font-medium transition ${preview === v ? 'bg-bg text-accent shadow-sm' : 'text-muted hover:text-fg'}`}
            >
              {l}
            </button>
          ))}
        </div>
        {!preview && (
          <>
            <button
              type="button"
              aria-label="In đậm (Ctrl+B)"
              title="In đậm (Ctrl+B)"
              onClick={() => wrap('**', '**', 'đậm')}
              className={tool}
            >
              <Ico>
                <path d="M6 4h8a4 4 0 0 1 0 8H6zM6 12h9a4 4 0 0 1 0 8H6z" />
              </Ico>
            </button>
            <button
              type="button"
              aria-label="In nghiêng (Ctrl+I)"
              title="In nghiêng (Ctrl+I)"
              onClick={() => wrap('*', '*', 'nghiêng')}
              className={tool}
            >
              <Ico>
                <path d="M19 4h-9M14 20H5M15 4 9 20" />
              </Ico>
            </button>
            <span className="mx-1 h-5 w-px bg-line" aria-hidden />
            <button
              type="button"
              aria-label="Code trong dòng"
              title="Code trong dòng"
              onClick={() => wrap('`', '`', 'code')}
              className={tool}
            >
              <Ico>
                <path d="m16 18 6-6-6-6M8 6l-6 6 6 6" />
              </Ico>
            </button>
            <button
              type="button"
              aria-label="Khối code"
              title="Khối code"
              onClick={() => wrap('\n```js\n', '\n```\n', '// code')}
              className={tool}
            >
              <Ico>
                <rect x="3" y="4" width="18" height="16" rx="2" />
                <path d="m9 10-2 2 2 2M15 10l2 2-2 2" />
              </Ico>
            </button>
            <button
              type="button"
              aria-label="Trích dẫn"
              title="Trích dẫn"
              onClick={() => linePrefix('> ')}
              className={tool}
            >
              <Ico>
                <path d="M3 21c3 0 7-1 7-8V5H4v7h4M14 21c3 0 7-1 7-8V5h-6v7h4" />
              </Ico>
            </button>
            <button
              type="button"
              aria-label="Danh sách"
              title="Danh sách"
              onClick={() => linePrefix('- ')}
              className={tool}
            >
              <Ico>
                <path d="M9 6h12M9 12h12M9 18h12M4 6h.01M4 12h.01M4 18h.01" />
              </Ico>
            </button>
            <button
              type="button"
              aria-label="Chèn liên kết"
              title="Chèn liên kết"
              onClick={() => wrap('[', '](https://)', 'văn bản')}
              className={tool}
            >
              <Ico>
                <path d="M10 13a5 5 0 0 0 7 0l3-3a5 5 0 0 0-7-7l-1 1M14 11a5 5 0 0 0-7 0l-3 3a5 5 0 0 0 7 7l1-1" />
              </Ico>
            </button>
            <div ref={pop} className="relative">
              <button
                type="button"
                aria-label="Chèn emoji"
                aria-expanded={emoji}
                title="Emoji"
                onClick={() => setEmoji(!emoji)}
                className={`${tool} ${emoji ? 'bg-accent/10 text-accent' : ''}`}
              >
                <Ico>
                  <circle cx="12" cy="12" r="9" />
                  <path d="M8 14s1.5 2 4 2 4-2 4-2M9 9h.01M15 9h.01" />
                </Ico>
              </button>
              {emoji && (
                <div className="absolute left-0 z-20 mt-1.5 w-64 rounded-xl border border-line bg-bg p-2 shadow-xl">
                  <div className="grid grid-cols-8 gap-0.5" onMouseDown={(e) => e.preventDefault()}>
                    {EMOJI_LIST.map((m) => (
                      <button
                        key={m}
                        type="button"
                        onClick={() => insert(m)}
                        className="grid h-8 place-items-center rounded text-lg transition hover:scale-110 hover:bg-accent/10"
                      >
                        {m}
                      </button>
                    ))}
                  </div>
                  <div className="mt-2 flex items-center justify-between border-t border-line pt-2 text-xs text-muted">
                    <span>Bấm để chèn, chọn được nhiều emoji</span>
                    <button
                      type="button"
                      onClick={() => setEmoji(false)}
                      className="rounded-md bg-accent px-2.5 py-1 font-semibold text-onacc"
                    >
                      Xong
                    </button>
                  </div>
                </div>
              )}
            </div>
          </>
        )}
        <button
          type="button"
          onClick={() => setHelp(true)}
          aria-label="Hướng dẫn định dạng"
          title="Hướng dẫn định dạng"
          className="ml-auto grid h-7 w-7 place-items-center rounded-full border border-line text-sm font-bold text-muted transition hover:border-accent hover:text-accent"
        >
          ?
        </button>
      </div>
      {preview ? (
        <div
          className="cmt min-h-[7.5rem] px-4 py-3 text-sm"
          dangerouslySetInnerHTML={{
            __html: value.trim() ? renderComment(value) : '<p class="text-muted">Chưa có gì để xem trước.</p>',
          }}
        />
      ) : (
        <textarea
          ref={ta}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={onKey}
          rows={5}
          autoFocus={autoFocus}
          placeholder={placeholder}
          aria-label="Nội dung bình luận"
          className="cmt-input block w-full resize-y bg-transparent px-4 py-3 text-sm leading-relaxed outline-none placeholder:text-muted/70"
        />
      )}
      <div className="flex justify-end px-3 pb-2 text-xs text-muted">
        <span className={over ? 'font-semibold text-red-600' : near ? 'text-amber-600' : ''}>
          {value.length}/{max}
        </span>
      </div>
      <Guide open={help} onClose={() => setHelp(false)} />
    </div>
  );
}
