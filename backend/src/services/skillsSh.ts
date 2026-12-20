// Cách đọc payload của skills.sh dựa trên LinklyAI/best-skills-runner (MIT, © LinklyAI).
export type Skill = { source: string; name: string; installs: number; weekly: number[]; official: boolean };

type Raw = { source: string; name: string; installs: number; weeklyInstalls?: number[]; isOfficial?: boolean };

// chỉ nhận owner/repo trên GitHub; nguồn là tên miền lạ hay bị spam số lượt cài
const GITHUB_SOURCE = /^[\w.-]+\/[\w.-]+$/;
const CHUNK = /self\.__next_f\.push\(\[1,("(?:[^"\\]|\\.)*")\]\)/g;
const LIST = /"initialSkills":(\[.*?\}\])/s;

/** Danh sách nằm trong payload React của trang chủ, không lấy qua /api (robots.txt cấm). */
export function parseSkills(html: string): Skill[] {
  const payload = [...html.matchAll(CHUNK)].map((match) => JSON.parse(match[1]) as string).join('');
  const list = payload.match(LIST)?.[1];
  if (!list) throw new Error('skills.sh: không thấy danh sách, có thể trang đã đổi cấu trúc');
  return (JSON.parse(list) as Raw[])
    .filter((skill) => GITHUB_SOURCE.test(skill.source))
    .map((skill) => ({
      source: skill.source,
      name: skill.name,
      installs: skill.installs,
      weekly: skill.weeklyInstalls ?? [],
      official: skill.isOfficial ?? false,
    }));
}

/**
 * Skills.sh đếm lượt cài theo cả repo nên skill cùng bộ có số gần y hệt: cùng repo mà lượt tuần lệch trong 10% thì chỉ
 * giữ dòng đứng trước.
 */
export function foldBundles<T extends { source: string; weekly: number }>(rows: T[]): T[] {
  const kept: T[] = [];
  for (const row of rows) {
    const same = kept.some(
      (k) => k.source === row.source && Math.abs(k.weekly - row.weekly) <= 0.1 * Math.max(k.weekly, row.weekly),
    );
    if (!same) kept.push(row);
  }
  return kept;
}
