/** Trang cá nhân Facebook chỉ nhận chữ thuần, nên bỏ dấu Markdown khi sao chép. */
export const fbPlain = (md: string) =>
  md
    .replace(/^```.*\n?/gm, '')
    .replace(/^#{1,6}\s+/gm, '')
    .replace(/\*\*(.+?)\*\*/g, '$1')
    .replace(/(^|[^*\w])\*(?=\S)(.+?)\*/g, '$1$2')
    .replace(/`([^`\n]+)`/g, '$1');
