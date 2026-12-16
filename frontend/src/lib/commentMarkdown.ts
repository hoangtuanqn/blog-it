import { Marked } from "marked";
import { esc, highlight, LANG } from "./markdown";

// Markdown cho bình luận (kiểu Viblo): đậm/nghiêng/gạch, `code`, ```khối code``` có tô màu, trích dẫn, danh sách, bảng, link, emoji :shortcode:.
// An toàn: HTML thô bị escape, ảnh không render, link chỉ http(s)/mailto và gắn nofollow; kết quả chỉ chứa thẻ do renderer dưới đây sinh ra.

export const EMOJIS: Record<string, string> = {
  smile: "😄", grin: "😁", joy: "😂", wink: "😉", sunglasses: "😎", thinking: "🤔", sob: "😭", scream: "😱", eyes: "👀", wave: "👋",
  "+1": "👍", "-1": "👎", ok_hand: "👌", clap: "👏", raised_hands: "🙌", pray: "🙏", muscle: "💪", heart: "❤️", fire: "🔥", tada: "🎉",
  rocket: "🚀", bug: "🐛", bulb: "💡", warning: "⚠️", white_check_mark: "✅", x: "❌", zap: "⚡", star: "⭐", "100": "💯", coffee: "☕",
};
export const EMOJI_LIST = Object.values(EMOJIS);
const withEmoji = (s: string) => s.replace(/:([a-z0-9_+-]+):/g, (m, k: string) => EMOJIS[k] ?? m);

const md = new Marked({
  gfm: true,
  breaks: true,
  renderer: {
    html: ({ text }) => esc(text),
    image: ({ text }) => esc(text),
    heading({ tokens }) {
      return `<p><strong>${this.parser.parseInline(tokens)}</strong></p>`; // không cho # chiếm cả khung bình luận
    },
    text(t) {
      return "tokens" in t && t.tokens ? this.parser.parseInline(t.tokens) : withEmoji(esc(t.text));
    },
    link({ href, tokens }) {
      if (!/^(https?:|mailto:)/i.test(href)) return this.parser.parseInline(tokens);
      return `<a href="${esc(href)}" target="_blank" rel="nofollow ugc noopener noreferrer">${this.parser.parseInline(tokens)}</a>`;
    },
    code({ text, lang }) {
      const l = (lang ?? "").trim().split(/\s/)[0].toLowerCase();
      return (
        `<figure class="code my-3"><div class="flex items-center justify-between border-b border-line px-3 py-1.5 text-xs font-mono text-muted"><span>${esc(LANG[l] ?? (l || "code"))}</span>` +
        `<button type="button" data-copy class="rounded px-2 py-1 hover:bg-line hover:text-fg transition">Sao chép</button></div>` +
        `<pre><code>${highlight(l, text)}</code></pre></figure>`
      );
    },
  },
});

export const renderComment = (src: string) => md.parse(src, { async: false }) as string;

/** Nút "Sao chép" trong khối code của bình luận (ủy quyền sự kiện từ vùng chứa). */
export async function handleCopyClick(e: { target: EventTarget }): Promise<boolean> {
  const b = (e.target as HTMLElement).closest<HTMLButtonElement>("[data-copy]");
  if (!b) return false;
  try {
    await navigator.clipboard.writeText(b.closest("figure")!.querySelector("pre")!.innerText);
    b.textContent = "Đã chép ✓";
  } catch {
    b.textContent = "Không chép được";
  }
  setTimeout(() => (b.textContent = "Sao chép"), 1500);
  return true;
}
