/** Chữ giữa cặp ** trong mô tả repo được in đậm. */
export function Rich({ text }: { text: string }) {
  return text.split(/\*\*(.+?)\*\*/).map((part, i) => (i % 2 ? <strong key={i}>{part}</strong> : part));
}
