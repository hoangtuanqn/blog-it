// Đồng bộ thư viện từ davila7/claude-code-templates (MIT) vào bảng library. Chạy tay:
//   npx tsx scripts/import-library.ts
import { env } from '~/config/env';
import db from '~/db';
import { contentFiles, folderFiles, installCommand, LIBRARY_TYPES, slugOf } from '~/services/library';

const REPO = 'davila7/claude-code-templates';
const PARALLEL = 16;

type Component = {
  name: string;
  path?: string;
  id?: string;
  category?: string;
  description?: string;
  author?: string;
  downloads?: number;
  installCommand?: string;
};

async function raw(path: string) {
  const res = await fetch(`https://raw.githubusercontent.com/${REPO}/HEAD/${encodeURI(path)}`);
  if (!res.ok) throw new Error(`GitHub ${res.status}: ${path}`);
  return (await res.text()).replace(/\r\n/g, '\n');
}

// mục nằm ở kho ngoài chỉ có source.json trỏ đường
async function externalSource(type: string, path: string, tree: Set<string>) {
  const pointer = `cli-tool/components/${type}/${path}/source.json`;
  if (tree.has(pointer)) {
    const { repo, commit, path: folder } = JSON.parse(await raw(pointer)) as Record<string, string | undefined>;
    if (/^[\w.-]+\/[\w.-]+$/.test(repo ?? '')) {
      return encodeURI(`https://github.com/${repo}/tree/${commit ?? 'HEAD'}/${folder ?? ''}`);
    }
  }
  return `https://github.com/${REPO}/tree/HEAD/cli-tool`;
}

async function main() {
  const res = await fetch(`https://api.github.com/repos/${REPO}/git/trees/HEAD?recursive=1`, {
    headers: { Authorization: `Bearer ${env.githubToken}`, 'User-Agent': 'repo-import' },
  });
  if (!res.ok) throw new Error(`GitHub ${res.status}`);
  const entries = ((await res.json()) as { tree: { path: string; type: string }[] }).tree;
  // chỉ file: thư mục skill cũng nằm trong danh sách
  const tree = new Set(entries.filter((entry) => entry.type === 'blob').map((entry) => entry.path));
  const components = JSON.parse(await raw('docs/components.json')) as Record<string, Component[]>;
  const { trending } = JSON.parse(await raw('docs/trending-data.json')) as {
    trending: Record<string, { path?: string; name: string; downloadsWeek: number }[]>;
  };

  // nhiều skill của Anthropic là giấy phép riêng: chỉ dẫn link, không chép nội dung
  const restricted = new Set<string>();
  for (const file of tree) {
    const folder = file.match(/^(cli-tool\/components\/.+)\/LICENSE[^/]*$/)?.[1];
    if (folder && /all rights reserved|proprietary/i.test(await raw(file))) {
      if (!/Apache License|Permission is hereby granted|Redistribution and use/.test(await raw(file))) {
        restricted.add(folder);
      }
    }
  }

  const jobs = Object.keys(LIBRARY_TYPES).flatMap((type) => {
    const weekly = new Map((trending[type] ?? []).map((item) => [item.path ?? item.name, item.downloadsWeek]));
    return (components[type] ?? []).map((item) => async () => {
      const path = item.path ?? item.id ?? item.name;
      const slug = slugOf(type, path);
      const file = contentFiles(type, path, tree);
      const hidden = [...restricted].some((folder) => file?.startsWith(`${folder}/`));
      const content = file && !hidden ? await raw(file) : null;
      const files = file && !hidden ? folderFiles(type, slug, file, tree) : [];
      const source = file ? `https://github.com/${REPO}/blob/HEAD/${file}` : await externalSource(type, path, tree);
      await db.query(
        `INSERT INTO library (type, slug, name, category, description, author, downloads, weekly, install, source_url, content, files)
         VALUES (?,?,?,?,?,?,?,?,?,?,?,?)
         ON DUPLICATE KEY UPDATE name = VALUES(name), category = VALUES(category), description = VALUES(description),
         author = VALUES(author), downloads = VALUES(downloads), weekly = VALUES(weekly), install = VALUES(install),
         source_url = VALUES(source_url), content = VALUES(content), files = VALUES(files)`,
        [
          type,
          slug,
          item.name,
          item.category ?? '',
          item.description ?? '',
          item.author ?? '',
          item.downloads ?? 0,
          weekly.get(path) ?? weekly.get(slug) ?? 0,
          installCommand(type, slug, item.installCommand),
          source,
          content,
          JSON.stringify(files),
        ],
      );
    });
  });

  let failed = 0;
  for (let i = 0; i < jobs.length; i += PARALLEL) {
    for (const result of await Promise.allSettled(jobs.slice(i, i + PARALLEL).map((job) => job()))) {
      if (result.status === 'rejected' && ++failed <= 5) console.warn(String(result.reason));
    }
  }
  console.log(`lưu ${jobs.length - failed}/${jobs.length} mục, lỗi ${failed}, ẩn nội dung ${restricted.size} thư mục`);
  if (failed) process.exitCode = 1;
}

main()
  .catch((e) => {
    console.error((e as Error).message);
    process.exitCode = 1;
  })
  .finally(() => db.end());
