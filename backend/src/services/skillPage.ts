import { CATEGORY_KEYWORDS, SKILL_CATEGORIES } from '~/config/skillCategories';

export type SkillInput = {
  source: string;
  name: string;
  path: string;
  category: string;
  summary: string;
  detail: {
    intro: string;
    useWhen: string[];
    notWhen: string[];
    prompts: string[];
    steps: string[];
    note?: string;
    guide?: string;
    translation?: string;
  };
};

/** Lỗi của một trang skill mới; mảng rỗng là đạt. */
export function skillInputErrors(skill: Partial<SkillInput>): string[] {
  const { source = '', name = '', path = '', category = '', summary = '', detail } = skill;
  const lists = [detail?.useWhen, detail?.notWhen, detail?.prompts, detail?.steps];
  return [
    !/^[\w.-]+\/[\w.-]+$/.test(source) && 'source phải là owner/repo',
    !/^[\w.:-]+$/.test(name) && 'name không hợp lệ',
    !/^([\w.-]+\/)*SKILL\.md$/.test(path) && 'path phải trỏ tới SKILL.md',
    !(category in SKILL_CATEGORIES) && `category lạ: ${category}`,
    (summary.length < 50 || summary.length > 200) && `summary dài ${summary.length}, cần 50-200 ký tự`,
    !detail?.intro && 'thiếu detail.intro',
    !lists.every((list) => list?.length) && 'detail cần đủ useWhen, notWhen, prompts, steps',
  ].filter((error): error is string => !!error);
}

const OPEN = /^(MIT|Apache-2\.0|BSD-[23]-Clause|ISC|0BSD|Unlicense|CC0-1\.0)$/;

/** Chỉ đăng nguyên SKILL.md khi biết chắc giấy phép cho phép; thứ tự: file LICENSE trong thư mục, frontmatter, repo. */
export function skillLicense(folderLicense: string | null, markdown: string, repoLicense: string): string {
  if (folderLicense !== null) {
    if (/Apache License\s+Version 2\.0/.test(folderLicense)) return 'Apache-2.0';
    if (/Permission is hereby granted, free of charge/.test(folderLicense)) return 'MIT';
    return '';
  }
  const declared = markdown.match(/^---\n[\s\S]*?^license:\s*(.+?)\s*$[\s\S]*?^---/m)?.[1];
  const license = declared ?? repoLicense;
  return OPEN.test(license) ? license : '';
}

/** `description` trong frontmatter, kể cả dạng nhiều dòng `>` và `|`. */
export function skillDescription(markdown: string): string {
  const front = markdown.match(/^---\n([\s\S]*?)\n---/)?.[1] ?? '';
  const value = front.match(/^description:[ \t]*(.*(?:\n[ \t]+.*)*)/m)?.[1] ?? '';
  return value
    .replace(/^[>|][+-]?/, '')
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/^(["'])(.*)\1$/, '$2');
}

export const guessCategory = (text: string) =>
  CATEGORY_KEYWORDS.find(([, pattern]) => pattern.test(text.toLowerCase()))?.[0] ?? 'other';
