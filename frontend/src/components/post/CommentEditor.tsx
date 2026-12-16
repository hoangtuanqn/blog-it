"use client";

import { useRef, useState } from "react";
import { EMOJI_LIST, renderComment } from "@/lib/commentMarkdown";

const tool = "grid h-9 min-w-9 place-items-center rounded-md px-2 text-sm text-muted transition hover:bg-card hover:text-fg";

/** Ô soạn bình luận Markdown: thanh công cụ (đậm, nghiêng, code, khối code, trích dẫn, danh sách, link, emoji), tab Xem trước, Ctrl/Cmd+Enter để gửi. */
export function CommentEditor({ value, onChange, onSubmit, max, placeholder, autoFocus }: { value: string; onChange: (v: string) => void; onSubmit: () => void; max: number; placeholder: string; autoFocus?: boolean }) {
  const ta = useRef<HTMLTextAreaElement>(null);
  const [preview, setPreview] = useState(false);
  const [emoji, setEmoji] = useState(false);

  // bọc phần đang chọn (hoặc chèn mẫu) rồi đặt lại vùng chọn
  function wrap(before: string, after = before, hint = "") {
    const el = ta.current!;
    const { selectionStart: a, selectionEnd: b } = el;
    const sel = value.slice(a, b) || hint;
    onChange(value.slice(0, a) + before + sel + after + value.slice(b));
    requestAnimationFrame(() => { el.focus(); el.setSelectionRange(a + before.length, a + before.length + sel.length); });
  }
  const linePrefix = (p: string) => wrap(`${value && !value.endsWith("\n") ? "\n" : ""}${p}`, "", "nội dung");

  function onKey(e: React.KeyboardEvent) {
    const mod = e.ctrlKey || e.metaKey;
    if (mod && e.key === "Enter") { e.preventDefault(); onSubmit(); }
    else if (mod && e.key.toLowerCase() === "b") { e.preventDefault(); wrap("**", "**", "đậm"); }
    else if (mod && e.key.toLowerCase() === "i") { e.preventDefault(); wrap("*", "*", "nghiêng"); }
  }

  const over = value.length > max;
  return (
    <div className="rounded-xl border border-line bg-card focus-within:border-accent">
      <div className="flex flex-wrap items-center gap-1 border-b border-line px-2 py-1">
        <div role="tablist" aria-label="Chế độ" className="mr-2 flex gap-1 text-sm">
          {[["Viết", false], ["Xem trước", true]].map(([l, v]) => (
            <button key={String(l)} type="button" role="tab" aria-selected={preview === v} onClick={() => setPreview(v as boolean)} className={`rounded-md px-3 py-1.5 font-medium transition ${preview === v ? "bg-bg text-fg" : "text-muted hover:text-fg"}`}>{l}</button>
          ))}
        </div>
        {!preview && (
          <>
            <button type="button" aria-label="In đậm (Ctrl+B)" title="In đậm (Ctrl+B)" onClick={() => wrap("**", "**", "đậm")} className={`${tool} font-bold`}>B</button>
            <button type="button" aria-label="In nghiêng (Ctrl+I)" title="In nghiêng (Ctrl+I)" onClick={() => wrap("*", "*", "nghiêng")} className={`${tool} italic`}>I</button>
            <button type="button" aria-label="Code trong dòng" title="Code trong dòng" onClick={() => wrap("`", "`", "code")} className={`${tool} font-mono`}>{"</>"}</button>
            <button type="button" aria-label="Khối code" title="Khối code" onClick={() => wrap("\n```js\n", "\n```\n", "// code")} className={`${tool} font-mono`}>{"{ }"}</button>
            <button type="button" aria-label="Trích dẫn" title="Trích dẫn" onClick={() => linePrefix("> ")} className={tool}>❝</button>
            <button type="button" aria-label="Danh sách" title="Danh sách" onClick={() => linePrefix("- ")} className={tool}>•</button>
            <button type="button" aria-label="Chèn liên kết" title="Chèn liên kết" onClick={() => wrap("[", "](https://)", "văn bản")} className={tool}>🔗</button>
            <div className="relative">
              <button type="button" aria-label="Chèn emoji" aria-expanded={emoji} title="Emoji" onClick={() => setEmoji(!emoji)} className={tool}>😊</button>
              {emoji && (
                <div className="absolute left-0 z-10 mt-1 grid w-64 grid-cols-8 gap-1 rounded-xl border border-line bg-bg p-2 shadow-lg">
                  {EMOJI_LIST.map((m) => <button key={m} type="button" onClick={() => { wrap(m, "", ""); setEmoji(false); }} className="grid h-8 place-items-center rounded hover:bg-card">{m}</button>)}
                </div>
              )}
            </div>
          </>
        )}
      </div>
      {preview ? (
        <div className="cmt min-h-[6.5rem] px-4 py-3 text-sm" dangerouslySetInnerHTML={{ __html: value.trim() ? renderComment(value) : '<p class="text-muted">Chưa có gì để xem trước.</p>' }} />
      ) : (
        <textarea ref={ta} value={value} onChange={(e) => onChange(e.target.value)} onKeyDown={onKey} rows={5} autoFocus={autoFocus} placeholder={placeholder} aria-label="Nội dung bình luận" className="block w-full resize-y bg-transparent px-4 py-3 font-mono text-sm outline-none" />
      )}
      <div className="flex items-center justify-between border-t border-line px-3 py-1.5 text-xs text-muted">
        <span>Hỗ trợ Markdown: **đậm**, `code`, ``` khối code ```. Ctrl+Enter để gửi.</span>
        <span className={over ? "font-semibold text-red-600" : ""}>{value.length}/{max}</span>
      </div>
    </div>
  );
}
