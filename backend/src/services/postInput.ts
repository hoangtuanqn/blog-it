import { CATEGORY_MAX, RESERVED_SLUGS, TITLE_MAX, WORDS_PER_MINUTE } from '~/config/constants';
import { FOLDER_PATTERN } from '~/services/media';

const text = (value: unknown, max: number) => (typeof value === 'string' ? value.trim().slice(0, max) : '');

export const tagName = (value: string) => value.trim().toLowerCase().replace(/\s+/g, '-').slice(0, 100);

export function parsePostInput(body: Record<string, unknown> = {}) {
  const content = text(body.content_md, Infinity).replace(/\r\n/g, '\n');
  const post = {
    slug: text(body.slug, 191),
    title: text(body.title, TITLE_MAX),
    meta_description: text(body.meta_description, 500),
    lede: text(body.lede, 1000),
    category: text(body.category, CATEGORY_MAX).toLowerCase(),
    thumbnail: text(body.thumbnail, TITLE_MAX),
    author: text(body.author, CATEGORY_MAX),
    status: body.status === 'published' ? 'published' : 'draft',
    content_md: content,
    read_minutes: Math.max(1, Math.ceil(content.split(/\s+/).length / WORDS_PER_MINUTE)),
    created_at: /^\d{4}-\d{2}-\d{2}[ T]\d{2}:\d{2}(:\d{2})?$/.test(String(body.created_at))
      ? String(body.created_at).replace('T', ' ')
      : null,
    tags: [...new Set((Array.isArray(body.tags) ? body.tags : []).map((tag) => tagName(String(tag))).filter(Boolean))],
  };

  let error = '';
  if (!post.title) error = 'Thiếu tiêu đề';
  else if (!FOLDER_PATTERN.test(post.slug)) error = 'Slug chỉ gồm chữ thường không dấu, số và dấu gạch nối';
  else if (RESERVED_SLUGS.includes(post.slug)) error = 'Slug này trùng với một trang của blog';
  else if (post.status === 'published' && !(post.content_md && post.thumbnail && post.category)) {
    error = 'Muốn đăng thì cần đủ nội dung, chuyên mục và ảnh bìa';
  }
  return { post, error };
}
