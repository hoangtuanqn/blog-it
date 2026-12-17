import { Marked } from 'marked';
import { COPY_FEEDBACK_MS } from '@/config/constants';
import { esc, highlight, LANG } from './highlight';

// An toàn: HTML thô bị escape, ảnh không render, link chỉ http(s)/mailto và gắn nofollow; kết quả chỉ chứa thẻ do renderer dưới đây sinh ra.

export const EMOJIS: Record<string, string> = {
  smile: '😄',
  grin: '😁',
  joy: '😂',
  wink: '😉',
  sunglasses: '😎',
  thinking: '🤔',
  sob: '😭',
  scream: '😱',
  eyes: '👀',
  wave: '👋',
  '+1': '👍',
  '-1': '👎',
  ok_hand: '👌',
  clap: '👏',
  raised_hands: '🙌',
  pray: '🙏',
  muscle: '💪',
  heart: '❤️',
  fire: '🔥',
  tada: '🎉',
  rocket: '🚀',
  bug: '🐛',
  bulb: '💡',
  warning: '⚠️',
  white_check_mark: '✅',
  x: '❌',
  zap: '⚡',
  star: '⭐',
  '100': '💯',
  coffee: '☕',
};
export const EMOJI_LIST = Object.values(EMOJIS);
const withEmoji = (text: string) => text.replace(/:([a-z0-9_+-]+):/g, (match, name: string) => EMOJIS[name] ?? match);

const md = new Marked({
  gfm: true,
  breaks: true,
  renderer: {
    html: ({ text }) => esc(text),
    image: ({ text }) => esc(text),
    heading({ tokens }) {
      return `<p><strong>${this.parser.parseInline(tokens)}</strong></p>`;
    },
    text(t) {
      return 'tokens' in t && t.tokens ? this.parser.parseInline(t.tokens) : withEmoji(esc(t.text));
    },
    link({ href, tokens }) {
      if (!/^(https?:|mailto:)/i.test(href)) return this.parser.parseInline(tokens);
      return `<a href="${esc(href)}" target="_blank" rel="nofollow ugc noopener noreferrer">${this.parser.parseInline(tokens)}</a>`;
    },
    code({ text, lang }) {
      const rawLang = (lang ?? '').trim().split(/\s/)[0].toLowerCase();
      const l = ALIAS[rawLang] ?? rawLang;
      return (
        `<figure class="code my-3"><div class="flex items-center justify-between border-b border-line px-3 py-1.5 text-xs font-mono text-muted"><span>${esc(LANG[l] ?? (l || 'code'))}</span>` +
        `<button type="button" data-copy class="rounded px-2 py-1 hover:bg-line hover:text-fg transition">Sao chép</button></div>` +
        `<pre><code>${highlight(l, text)}</code></pre></figure>`
      );
    },
  },
});

const ALIAS: Record<string, string> = {
  javascript: 'js',
  typescript: 'ts',
  py: 'python',
  golang: 'go',
  rs: 'rust',
  shell: 'sh',
  zsh: 'sh',
  csharp: 'cs',
  'c#': 'cs',
  'c++': 'cpp',
};
export const LANG_LIST = Object.entries(LANG);

export const renderComment = (src: string) => md.parse(src, { async: false }) as string;

export async function handleCopyClick(e: { target: EventTarget }): Promise<boolean> {
  const button = (e.target as HTMLElement).closest<HTMLButtonElement>('[data-copy]');
  if (!button) return false;
  try {
    await navigator.clipboard.writeText(button.closest('figure')!.querySelector('pre')!.innerText);
    button.textContent = 'Đã chép ✓';
  } catch {
    button.textContent = 'Không chép được';
  }
  setTimeout(() => (button.textContent = 'Sao chép'), COPY_FEEDBACK_MS);
  return true;
}
