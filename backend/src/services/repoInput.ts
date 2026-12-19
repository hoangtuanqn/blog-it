import { REPO_GROUPS } from '~/config/repoCategories';

export type RepoInput = {
  name: string;
  category: string;
  summary: string;
  tags: string[];
  detail: { intro: string; audience: string[]; when: string[]; points: string[]; note?: string; guide?: string };
};

const CATEGORIES = new Set(Object.values(REPO_GROUPS).flatMap((group) => Object.keys(group)));
const NAME = /^[\w.-]+\/[\w.-]+$/;
const HAN = /\p{Script=Han}/u;
// lệnh chép nguyên từ README được phép có chữ Hán
const CODE_BLOCK = /^```[\s\S]*?^```/gm;

/** Lỗi của một repo mới theo quy tắc trong skill repo-add; mảng rỗng là đạt. */
export function repoInputErrors(repo: Partial<RepoInput>): string[] {
  const { name = '', category = '', summary = '', tags, detail } = repo;
  const lists = [detail?.audience, detail?.when, detail?.points];
  const texts = [summary, detail?.intro ?? '', detail?.note ?? '', ...lists.flatMap((list) => list ?? [])];
  return [
    !NAME.test(name) && 'name phải là owner/name',
    !CATEGORIES.has(category) && `category lạ: ${category}`,
    (summary.length < 70 || summary.length > 125) && `summary dài ${summary.length}, cần 70-125 ký tự`,
    !tags?.length && 'thiếu tags',
    !detail?.intro && 'thiếu detail.intro',
    !lists.every((list) => list?.length) && 'detail cần đủ audience, when, points',
    texts.some((text) => text.split('**').length % 2 === 0) && 'dấu ** không khép',
    [...texts, (detail?.guide ?? '').replace(CODE_BLOCK, '')].some((text) => HAN.test(text)) && 'còn chữ Hán',
  ].filter((error): error is string => !!error);
}
