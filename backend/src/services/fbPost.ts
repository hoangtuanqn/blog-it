import { FB_POST } from '~/config/fbPost';

export type FbPostInput = {
  title: string;
  mode: (typeof FB_POST.modes)[number];
  group_name: string;
  post_slug: string;
  body: string;
  first_comment: string;
  status: (typeof FB_POST.statuses)[number];
};

const text = (value: unknown, max: number) =>
  String(value ?? '')
    .replace(/\r\n/g, '\n')
    .trim()
    .slice(0, max);

export function parseFbPostInput(raw: Record<string, unknown> | undefined): FbPostInput | { error: string } {
  const mode = FB_POST.modes.find((m) => m === raw?.mode);
  const status = FB_POST.statuses.find((s) => s === raw?.status) ?? 'draft';
  const title = text(raw?.title, FB_POST.titleMax);
  const body = text(raw?.body, FB_POST.bodyMax);
  const post_slug = text(raw?.post_slug, 191);
  if (!FB_POST.slugPattern.test(post_slug)) return { error: 'Slug bài blog chỉ gồm chữ thường, số và dấu gạch ngang' };
  if (!mode) return { error: 'Chọn trang cá nhân hoặc nhóm' };
  if (!title || !body) return { error: 'Cần tiêu đề (để bạn nhận ra bài) và nội dung' };
  return {
    title,
    mode,
    group_name: mode === 'group' ? text(raw?.group_name, FB_POST.groupMax) : '',
    post_slug,
    body,
    first_comment: text(raw?.first_comment, FB_POST.commentMax),
    status,
  };
}
