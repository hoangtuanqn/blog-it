import { Marked } from 'marked';

const escapeHtml = (text: string) => text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

// Đo ngày 22/12/2026 bằng dán thật vào ô soạn nhóm: <pre> mất chữ đơn cách, chỉ <code> nội dòng được giữ.
// Nên mỗi dòng code là một <code>, nối bằng <br>; khoảng trắng đầu dòng đổi sang &nbsp; để giữ thụt lề.
const codeBlock = (text: string) => {
  const lines = text.split('\n').map((line) => {
    if (!line) return '';
    const indent = line.length - line.trimStart().length;
    return `<code>${'&nbsp;'.repeat(indent)}${escapeHtml(line.trimStart())}</code>`;
  });
  return `<p>${lines.join('<br>')}</p>\n`;
};

const marked = new Marked({
  gfm: true,
  renderer: {
    link: ({ text }) => text,
    image: () => '',
    html: ({ text }) => escapeHtml(text),
    code: ({ text }) => codeBlock(text),
  },
});

/** Nhóm Facebook giữ định dạng khi dán HTML; trang cá nhân thì không, nên mỗi chế độ một đầu ra. */
export const fbHtml = (md: string) => marked.parse(md, { async: false });

export const fbPlain = (md: string) =>
  md
    .replace(/^```.*\n?/gm, '')
    .replace(/^#{1,6}\s+/gm, '')
    .replace(/\*\*(.+?)\*\*/g, '$1')
    .replace(/(^|[^*\w])\*(?=\S)(.+?)\*/g, '$1$2')
    .replace(/`([^`\n]+)`/g, '$1');

export async function copyForFacebook(md: string, mode: 'group' | 'personal') {
  const plain = fbPlain(md);
  if (mode === 'personal') return navigator.clipboard.writeText(plain);
  await navigator.clipboard.write([
    new ClipboardItem({
      'text/html': new Blob([fbHtml(md)], { type: 'text/html' }),
      'text/plain': new Blob([plain], { type: 'text/plain' }),
    }),
  ]);
}
