/** Mục mới chỉ có tên, link trỏ về trang liệt kê: chưa tìm ra repo gốc nên chưa có gì để xem. */
export const PLACEHOLDER_SOURCE = 'https://www.getclaudeskills.com/%';

/** Mục thư viện không cho hiện trên site, khóa dạng `type/slug`. */
export const LIBRARY_HIDDEN = [
  // script đi kèm là khung rỗng: chạy thì báo thành công nhưng không làm gì
  ...[
    'senior-architect',
    'senior-backend',
    'senior-data-engineer',
    'senior-data-scientist',
    'senior-devops',
    'senior-fullstack',
    'senior-prompt-engineer',
    'senior-qa',
    'senior-secops',
    'senior-security',
  ].map((name) => `skills/development/${name}`),
  // Sandbox: mỗi nền tảng chỉ giữ một thẻ, còn lại là file lẻ
  ...[
    'cloudflare/IMPLEMENTATION_SUMMARY.md',
    'cloudflare/QUICKSTART.md',
    'cloudflare/README.md',
    'cloudflare/SANDBOX_DEBUGGING.md',
    'cloudflare/package.json',
    'cloudflare/tsconfig.json',
    'docker/package.json',
    'e2b/SANDBOX_DEBUGGING.md',
  ].map((slug) => `sandbox/${slug}`),
];
