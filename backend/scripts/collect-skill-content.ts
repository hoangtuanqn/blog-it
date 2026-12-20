// Lấy SKILL.md của skill trên bảng skills.sh và của kho davila7/claude-code-templates (MIT). Chạy tay:
//   npx tsx scripts/collect-skill-content.ts
// shortcut: skill đã có trang thì bỏ qua; khi cần cập nhật nội dung gốc thì so sha của file.
import type { RowDataPacket } from 'mysql2';
import { FOLDER_CATEGORY } from '~/config/skillCategories';
import { env } from '~/config/env';
import db from '~/db';
import { guessCategory, skillDescription, skillLicense } from '~/services/skillPage';

const CATALOG = 'davila7/claude-code-templates';
const CATALOG_PATH = /^cli-tool\/components\/skills\/([^/]+)\/([^/]+)\/SKILL\.md$/;
const PARALLEL = 8;

type Entry = { path: string; type: string };

async function api<T>(path: string): Promise<T> {
  const res = await fetch(`https://api.github.com/repos/${path}`, {
    headers: { Authorization: `Bearer ${env.githubToken}`, 'User-Agent': 'repo-import' },
  });
  if (!res.ok) throw new Error(`GitHub ${res.status}: ${path}`);
  return res.json() as Promise<T>;
}

async function raw(source: string, path: string): Promise<string> {
  const res = await fetch(`https://raw.githubusercontent.com/${source}/HEAD/${encodeURI(path)}`);
  if (!res.ok) throw new Error(`GitHub ${res.status}: ${source}/${path}`);
  return (await res.text()).replace(/\r\n/g, '\n');
}

async function save(source: string, name: string, path: string, category: string, tree: Entry[], repoLicense: string) {
  const folder = path.replace(/SKILL\.md$/, '');
  const markdown = await raw(source, path);
  const description = skillDescription(markdown);
  if (!description) return false;
  const files = tree
    .filter((e) => e.type === 'blob' && e.path.startsWith(folder))
    .map((e) => e.path.slice(folder.length));
  const own = folder && files.find((file) => /^LICENSE[^/]*$/i.test(file));
  const license = skillLicense(own ? await raw(source, folder + own) : null, markdown, repoLicense);
  const summary = description.length > 200 ? `${description.slice(0, 197)}...` : description;
  await db.query(
    `INSERT IGNORE INTO skill_pages (source, name, category, summary, skill_md, files, license, path)
     VALUES (?,?,?,?,?,?,?,?)`,
    [
      source,
      name,
      category || guessCategory(`${name} ${description}`),
      summary,
      license ? markdown : null,
      JSON.stringify(files),
      license,
      path,
    ],
  );
  return true;
}

async function repo(source: string) {
  const { tree, truncated } = await api<{ tree: Entry[]; truncated: boolean }>(`${source}/git/trees/HEAD?recursive=1`);
  if (truncated) console.warn(`${source}: danh sách file bị cắt, có thể sót skill`);
  const { license } = await api<{ license: { spdx_id: string } | null }>(source);
  return { tree, license: license?.spdx_id ?? '' };
}

async function main() {
  if (!env.githubToken) throw new Error('Cần GITHUB_TOKEN trong .env');
  const [ranked] = await db.query<RowDataPacket[]>('SELECT source, name FROM skills');
  const [done] = await db.query<RowDataPacket[]>('SELECT source, name FROM skill_pages');
  const have = new Set(done.map((row) => `${row.source}/${row.name}`));
  const names = new Set([...done, ...ranked].map((row) => row.name as string));

  const catalog = await repo(CATALOG);
  const categoryByName = new Map<string, string>();
  const jobs: (() => Promise<boolean>)[] = [];
  for (const { path } of catalog.tree) {
    const [, folder, name] = path.match(CATALOG_PATH) ?? [];
    if (!name) continue;
    categoryByName.set(name, FOLDER_CATEGORY[folder] ?? '');
    // tên đã có ở repo gốc thì bản chép trong kho là trùng
    if (!names.has(name))
      jobs.push(() => save(CATALOG, name, path, FOLDER_CATEGORY[folder] ?? '', catalog.tree, catalog.license));
  }

  const wanted = new Map<string, string[]>();
  for (const { source, name } of ranked) {
    if (!have.has(`${source}/${name}`)) wanted.set(source, [...(wanted.get(source) ?? []), name]);
  }
  for (const [source, list] of wanted) {
    try {
      const { tree, license } = await repo(source);
      const paths = tree.filter((e) => e.path === 'SKILL.md' || e.path.endsWith('/SKILL.md')).map((e) => e.path);
      for (const name of list) {
        const folder = (path: string) => path.split('/').at(-2) ?? '';
        const path =
          paths.find((p) => folder(p) === name) ??
          paths.find((p) => folder(p) && name.endsWith(`-${folder(p)}`)) ??
          (paths.length === 1 ? paths[0] : undefined);
        if (path) jobs.push(() => save(source, name, path, categoryByName.get(name) ?? '', tree, license));
      }
    } catch (e) {
      console.warn((e as Error).message);
    }
  }

  let saved = 0;
  let failed = 0;
  for (let i = 0; i < jobs.length; i += PARALLEL) {
    const results = await Promise.allSettled(jobs.slice(i, i + PARALLEL).map((job) => job()));
    saved += results.filter((r) => r.status === 'fulfilled' && r.value).length;
    for (const r of results) if (r.status === 'rejected' && ++failed <= 5) console.warn(String(r.reason));
  }
  console.log(`lưu ${saved}/${jobs.length} skill, lỗi ${failed}`);
}

main()
  .catch((e) => {
    console.error((e as Error).message);
    process.exitCode = 1;
  })
  .finally(() => db.end());
