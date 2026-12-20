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
