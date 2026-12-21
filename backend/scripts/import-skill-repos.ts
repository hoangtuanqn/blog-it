// Thêm skill từ các repo chính chủ (MIT, Apache-2.0) vào bảng library. Chạy tay, chạy lại được:
//   npx tsx scripts/import-skill-repos.ts
import type { RowDataPacket } from 'mysql2';
import { env } from '~/config/env';
import db from '~/db';
import { BINARY, frontmatter, isRestricted } from '~/services/library';

const PARALLEL = 16;

const REPOS: { repo: string; category: (path: string) => string }[] = [
  { repo: 'github/awesome-copilot', category: () => 'copilot' },
  // thư mục đầu là phòng ban: sales, finance, legal…
  { repo: 'anthropics/knowledge-work-plugins', category: (path) => path.split('/')[0] },
  { repo: 'anthropics/claude-plugins-official', category: () => 'claude-plugins' },
];

type Entry = { path: string; type: string; mode: string };

async function raw(repo: string, path: string) {
  const res = await fetch(`https://raw.githubusercontent.com/${repo}/HEAD/${encodeURI(path)}`);
  if (!res.ok) throw new Error(`GitHub ${res.status}: ${repo}/${path}`);
  return (await res.text()).replace(/\r\n/g, '\n');
}

async function filesOf(repo: string) {
  const res = await fetch(`https://api.github.com/repos/${repo}/git/trees/HEAD?recursive=1`, {
    headers: { Authorization: `Bearer ${env.githubToken}`, 'User-Agent': 'repo-import' },
  });
  if (!res.ok) throw new Error(`GitHub ${res.status}: ${repo}`);
  const { tree, truncated } = (await res.json()) as { tree: Entry[]; truncated: boolean };
  if (truncated) throw new Error(`${repo}: cây thư mục bị cắt`);
  // bỏ symlink (mode 120000): nội dung của nó chỉ là một đường dẫn
  return tree.filter((entry) => entry.type === 'blob' && entry.mode !== '120000').map((entry) => entry.path);
}

async function main() {
  const [rows] = await db.query<RowDataPacket[]>("SELECT slug, source_url FROM library WHERE type = 'skills'");
  // tên đã có từ nguồn khác thì bỏ qua; mục của chính repo đó thì cập nhật lại
  const taken = new Map<string, string>(
    rows.map((row) => [(row.slug as string).split('/').pop()!.toLowerCase(), row.source_url as string]),
  );
  let failed = 0;

  for (const { repo, category } of REPOS) {
    const files = await filesOf(repo);
    const origin = `https://github.com/${repo}/`;

    const restricted: string[] = [];
    for (const file of files) {
      const folder = file.match(/^(.+)\/LICENSE[^/]*$/)?.[1];
      if (folder && isRestricted(await raw(repo, file))) restricted.push(`${folder}/`);
    }

    const jobs = files.flatMap((path) => {
      const folder = path.match(/^(.+)\/SKILL\.md$/)?.[1];
      if (!folder) return [];
      const key = folder.split('/').pop()!.toLowerCase();
      const owner = taken.get(key);
      if (owner && !owner.startsWith(origin)) return [];
      const source = `${origin}blob/HEAD/${encodeURI(path)}`;
      if (owner && owner !== source) return [];
      taken.set(key, source);

      return [
        async () => {
          const hidden = restricted.some((prefix) => path.startsWith(prefix));
          const markdown = await raw(repo, path);
          const meta = frontmatter(markdown);
          const inside = hidden ? [] : files.filter((file) => file.startsWith(`${folder}/`) && !BINARY.test(file));
          await db.query(
            `INSERT INTO library (type, slug, name, category, description, author, install, source_url, content, files)
             VALUES ('skills',?,?,?,?,?,?,?,?,?)
             ON DUPLICATE KEY UPDATE name = VALUES(name), description = VALUES(description),
             author = VALUES(author), install = VALUES(install), source_url = VALUES(source_url),
             content = VALUES(content), files = VALUES(files)`,
            [
              `${category(path)}/${key}`,
              (meta.name || key).slice(0, 190),
              category(path),
              meta.description,
              repo.split('/')[0],
              `npx skills add ${origin}tree/main/${encodeURI(folder)} -a claude-code`,
              source,
              hidden ? null : markdown,
              JSON.stringify(inside.map((file) => file.slice(folder.length + 1))),
            ],
          );
        },
      ];
    });

    let lost = 0;
    for (let i = 0; i < jobs.length; i += PARALLEL) {
      for (const result of await Promise.allSettled(jobs.slice(i, i + PARALLEL).map((job) => job()))) {
        if (result.status === 'rejected' && ++lost <= 5) console.warn(String(result.reason));
      }
    }
    failed += lost;
    console.log(`${repo}: lưu ${jobs.length - lost}/${jobs.length}, ẩn nội dung ${restricted.length} thư mục`);
  }
  if (failed) process.exitCode = 1;
}

main()
  .catch((e) => {
    console.error((e as Error).message);
    process.exitCode = 1;
  })
  .finally(() => db.end());
