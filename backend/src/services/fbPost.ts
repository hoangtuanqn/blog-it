import { FB_POST } from '~/config/fbPost';

export type FbPostInput = {
  title: string;
  mode: (typeof FB_POST.modes)[number];
  post_slug: string;
  body: string;
  first_comment: string;
};

const text = (value: unknown, max = Infinity) =>
  String(value ?? '')
    .replace(/\r\n/g, '\n')
    .trim()
    .slice(0, max);

export function parseFbPostInput(raw: Record<string, unknown> | undefined): FbPostInput | { error: string } {
  const mode = FB_POST.modes.find((m) => m === raw?.mode);
  const post_slug = text(raw?.post_slug, 191);
  if (!FB_POST.slugPattern.test(post_slug)) return { error: 'Slug bài blog chỉ gồm chữ thường, số và dấu gạch ngang' };
  if (!mode) return { error: 'Chọn Facebook cá nhân, TikTok hoặc YouTube' };
  const title = text(raw?.title, mode === 'youtube' ? Infinity : FB_POST.titleMax);
  const body = text(raw?.body);
  if (!title || !body) return { error: 'Cần tiêu đề và nội dung' };
  // Over-limit text is rejected, not cut: a silent cut would drop the link and hashtags at the end.
  const bodyMax = FB_POST.bodyMax[mode];
  if (body.length > bodyMax) return { error: `Nội dung dài ${body.length} ký tự, tối đa ${bodyMax}` };
  if (mode === 'youtube') {
    if (title.length > FB_POST.youtubeTitleMax)
      return { error: `Tiêu đề YouTube tối đa ${FB_POST.youtubeTitleMax} ký tự` };
    if (/[<>]/.test(title + body)) return { error: 'YouTube không nhận dấu < và > trong tiêu đề, mô tả' };
  }
  const hashtags = body.match(/(?<![^\s])#[\p{L}\p{M}\p{N}_]+/gu)?.length ?? 0;
  const hashtagMax = FB_POST.hashtagMax[mode];
  if (hashtags > hashtagMax) return { error: `Có ${hashtags} hashtag, tối đa ${hashtagMax}` };
  if (mode !== 'personal') {
    const used = body.toLowerCase().split(/\s+/);
    const missing = FB_POST.brandHashtags.filter((tag) => !used.includes(tag));
    if (missing.length) return { error: `Thiếu hashtag thương hiệu ${missing.join(' ')}` };
  }
  return {
    title,
    mode,
    post_slug,
    body,
    first_comment: text(raw?.first_comment, FB_POST.commentMax),
  };
}
