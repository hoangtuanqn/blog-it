// khối mã kiểu trang docs, dùng chung cho bài viết, hướng dẫn repo và bình luận
const icon = (path: string) =>
  `<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" width="18" height="18"><path d="${path}"/></svg>`;

export const COPY_ICON = icon('M9 9h11v11H9zM5 15H4V4h11v1');
export const CHECK_ICON = icon('M20 6L9 17l-5-5');

export const codeHead = (label: string) =>
  `<div class="code-head"><span class="code-label">${label}</span>` +
  `<button type="button" data-copy class="code-copy" aria-label="Sao chép" title="Sao chép">${COPY_ICON}</button></div>`;
