import { INTERVIEW } from '~/config/constants';

export interface ParsedQuestion {
  position: number;
  slug: string;
  title: string;
  level: string;
  kind: string;
  topicLabel: string;
  answer: string;
  keyPoints: string;
  followups: string;
  mistakes: string;
}

const SECTIONS = {
  answer: 'Đáp án mẫu',
  keyPoints: 'Ý chính',
  followups: 'Câu hỏi nối tiếp thường gặp',
  mistakes: 'Lỗi thường gặp',
} as const;

export const slugify = (text: string, max = 150) =>
  text
    .toLowerCase()
    .replace(/đ/g, 'd')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .slice(0, max)
    .replace(/^-+|-+$/g, '');

function section(block: string, heading: string) {
  const start = block.indexOf(`\n### ${heading}\n`);
  if (start < 0) return '';
  const body = block.slice(start + heading.length + 6);
  const next = Object.values(SECTIONS)
    .map((name) => body.indexOf(`\n### ${name}\n`))
    .filter((index) => index >= 0);
  return body
    .slice(0, next.length ? Math.min(...next) : undefined)
    .replace(/\n---\s*$/, '')
    .trim();
}

function parseQuestion(block: string, index: number): ParsedQuestion {
  const heading = /^## (\d+)\. (.+)$/m.exec(block);
  const meta = /^\*\*Cấp độ:\*\* (.+?) · \*\*Loại:\*\* (.+?) · \*\*Chủ đề:\*\* (.+?)(?: · .*)?$/m.exec(block);
  const answer = section(block, SECTIONS.answer);
  const fail = (what: string) => new Error(`Câu thứ ${index + 1}: thiếu ${what}`);
  if (!heading) throw fail('tiêu đề');
  if (!meta || !INTERVIEW.levels.includes(meta[1])) throw fail('cấp độ/loại/chủ đề hợp lệ');
  if (!answer) throw fail('đáp án mẫu');
  return {
    position: Number(heading[1]),
    title: heading[2].trim(),
    slug: slugify(heading[2]) || `cau-${heading[1]}`,
    level: meta[1],
    kind: meta[2],
    topicLabel: meta[3].trim(),
    answer,
    keyPoints: section(block, SECTIONS.keyPoints),
    followups: section(block, SECTIONS.followups),
    mistakes: section(block, SECTIONS.mistakes),
  };
}

export function parseInterviewFile(source: string): ParsedQuestion[] {
  const text = source.replace(/\r\n/g, '\n');
  const blocks = text.split(/^<a id="q\d+"><\/a>$/m).slice(1);
  const questions = blocks.map(parseQuestion);
  const declared = Number(/^# .*\((\d+) câu\)/m.exec(text)?.[1]);
  if (questions.length !== declared) {
    throw new Error(`Đầu file ghi ${declared} câu nhưng đọc được ${questions.length}`);
  }

  const used = new Set<string>();
  for (const question of questions) {
    let slug = question.slug;
    for (let n = 2; used.has(slug); n++) slug = `${question.slug}-${n}`;
    used.add(slug);
    question.slug = slug;
  }
  return questions;
}
