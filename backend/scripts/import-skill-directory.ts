// Nhập skill có trên getclaudeskills.com mà thư viện chưa có, lấy thẳng từ repo GitHub gốc.
// Chạy lâu (robots.txt yêu cầu cách 10 giây mỗi trang), ngắt rồi chạy lại là làm tiếp:
//   npx tsx scripts/import-skill-directory.ts <missing.tsv> <state.json>
import { appendFileSync, existsSync, readFileSync, writeFileSync } from 'node:fs';
import { setTimeout as sleep } from 'node:timers/promises';
import { env } from '~/config/env';
import db from '~/db';
import { BINARY, frontmatter, isRestricted, skillGroup } from '~/services/library';
import { matchSlugs, parseSkillPage } from '~/services/skillDirectory';

const SITE = 'https://www.getclaudeskills.com/skills/';
const DELAY_MS = 10 * 1000;
const TIMEOUT_MS = 60 * 1000;
const MAX_FILES = 200;
const PARALLEL = 16;
// repo lớn: vét trước một lượt, không phải tải trang nào
const SEEDS = [
  'github/awesome-copilot',
  'mukul975/anthropic-cybersecurity-skills',
  'sickn33/antigravity-awesome-skills',
  'alirezarezvani/claude-skills',
  'nexu-io/open-design',
  'jeremylongshore/claude-code-plugins-plus-skills',
  'nousresearch/hermes-agent',
  'k-dense-ai/scientific-agent-skills',
  'calesthio/openmontage',
  'anthropics/financial-services',
  'microsoft/vscode',
];
// chỉ các giấy phép này mới chép nội dung về, còn lại chỉ dẫn link
const COPYABLE = [
  'MIT',
  'Apache-2.0',
  'BSD-2-Clause',
  'BSD-3-Clause',
  'ISC',
  'MPL-2.0',
  'CC0-1.0',
  'CC-BY-4.0',
  'Unlicense',
];

type Repo = { branch: string; copy: boolean; files: string[] };

const [listFile, stateFile] = process.argv.slice(2);
const state: Record<string, string> = existsSync(stateFile) ? JSON.parse(readFileSync(stateFile, 'utf8')) : {};
const missing = new Set(
  readFileSync(listFile, 'utf8')
    .split('\n')
    .slice(1)
    .map((line) => line.split('\t')[0])
    .filter((slug) => slug && (!state[slug] || state[slug] === 'error')),
);
const repos = new Map<string, Repo>();
const licenses = new Map<string, boolean>();

function log(message: string) {
  const line = `${new Date().toISOString()} ${message}`;
  console.log(line);
  appendFileSync(stateFile.replace(/\.json$/, '.log'), `${line}\n`);
}

async function get(url: string, headers: Record<string, string> = {}) {
  const res = await fetch(url, {
    headers: { 'User-Agent': 'repo-import', ...headers },
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  // GitHub hết lượt gọi: đợi tới giờ mở lại rồi gọi tiếp
  if ((res.status === 403 || res.status === 429) && res.headers.get('x-ratelimit-remaining') === '0') {
    const wait = Number(res.headers.get('x-ratelimit-reset')) * 1000 - Date.now() + 5000;
    log(`GitHub hết lượt, đợi ${Math.ceil(wait / 60000)} phút`);
    await sleep(wait);
    return get(url, headers);
  }
  return res;
}

const api = (path: string) =>
  get(`https://api.github.com/repos/${path}`, { Authorization: `Bearer ${env.githubToken}` });

async function raw(repo: string, branch: string, path: string) {
  const res = await get(`https://raw.githubusercontent.com/${repo}/${branch}/${encodeURI(path)}`);
  if (!res.ok) throw new Error(`GitHub ${res.status}: ${repo}/${path}`);
  return (await res.text()).replace(/\r\n/g, '\n');
}

// chỉ đọc LICENSE của thư mục skill và thư mục cha; repo lớn có hàng nghìn file LICENSE
async function restricted(repo: string, branch: string, path: string, files: string[]) {
  for (const file of files) {
    const folder = file.match(/^(.+)\/LICENSE[^/]*$/)?.[1];
    if (!folder || !path.startsWith(`${folder}/`)) continue;
    const key = `${repo}/${file}`;
    if (!licenses.has(key)) licenses.set(key, isRestricted(await raw(repo, branch, file)));
    if (licenses.get(key)) return true;
  }
  return false;
}

async function save(slug: string, repo: string, branch: string, dir: string, info: Repo) {
  const path = dir ? `${dir}/SKILL.md` : 'SKILL.md';
  const markdown = await raw(repo, branch, path);
  const meta = frontmatter(markdown);
  const name = (meta.name || dir.split('/').pop() || slug).slice(0, 190);
  const hidden = !info.copy || (await restricted(repo, branch, path, info.files));
  const inside =
    hidden || !dir
      ? []
      : info.files.filter((file) => file.startsWith(`${dir}/`) && !BINARY.test(file)).slice(0, MAX_FILES);
  const source = `https://github.com/${repo}/blob/${branch}/${encodeURI(path)}`;
  const install = `npx skills add https://github.com/${repo}${dir ? `/tree/${branch}/${encodeURI(dir)}` : ''} -a claude-code`;
  if (source.length > 300 || install.length > 300) throw new Error(`đường dẫn quá dài: ${slug}`);
  const group = skillGroup('copilot', name);
  await db.query(
    `INSERT INTO library (type, slug, name, category, description, author, install, source_url, content, files)
     VALUES ('skills',?,?,?,?,?,?,?,?,?)
     ON DUPLICATE KEY UPDATE name = VALUES(name), description = VALUES(description), author = VALUES(author), install = VALUES(install),
     source_url = VALUES(source_url), content = VALUES(content), files = VALUES(files)`,
    [
      `${group}/${slug}`,
      name,
      group,
      meta.description,
      repo.split('/')[0].slice(0, 120),
      install,
      source,
      hidden ? null : markdown,
      JSON.stringify(inside.map((file) => file.slice(dir.length + 1))),
    ],
  );
  // bỏ dòng giữ chỗ chỉ có tên, nếu nó nằm ở nhóm khác
  await db.query("DELETE FROM library WHERE type = 'skills' AND source_url = ?", [SITE + slug]);
}

async function loadRepo(repo: string, wanted?: string) {
  const known = repos.get(repo);
  if (known) return { info: known, fresh: false };
  const meta = await api(repo);
  if (!meta.ok) throw new Error(`GitHub ${meta.status}: ${repo}`);
  const { license, default_branch } = (await meta.json()) as {
    license: { spdx_id: string } | null;
    default_branch: string;
  };
  const branch = wanted ?? default_branch;
  const res = await api(`${repo}/git/trees/${branch}?recursive=1`);
  if (!res.ok) throw new Error(`GitHub ${res.status}: cây ${repo}`);
  const { tree } = (await res.json()) as { tree: { path: string; type: string; mode: string }[] };
  const files = tree.filter((entry) => entry.type === 'blob' && entry.mode !== '120000').map((entry) => entry.path);
  const info = { branch, copy: COPYABLE.includes(license?.spdx_id ?? ''), files };
  repos.set(repo, info);
  return { info, fresh: true };
}

function done(slug: string, result: string) {
  state[slug] = result;
  missing.delete(slug);
}

// nhập mọi skill trong repo khớp tên còn thiếu
async function sweep(repo: string, info: Repo) {
  const owner = repo.split('/')[0];
  const jobs = info.files.flatMap((file) => {
    const dir = file.match(/^(.+)\/SKILL\.md$/)?.[1];
    if (!dir) return [];
    return matchSlugs(dir.split('/').pop()!, owner, missing).map((slug) => {
      // giữ chỗ ngay để thư mục trùng tên không nhập cùng slug hai lần
      missing.delete(slug);
      return { slug, dir };
    });
  });
  for (let i = 0; i < jobs.length; i += PARALLEL) {
    await Promise.all(
      jobs.slice(i, i + PARALLEL).map(({ slug, dir }) =>
        save(slug, repo, info.branch, dir, info).then(
          () => done(slug, 'ok'),
          (e) => {
            missing.add(slug);
            log(`${slug}: ${(e as Error).message}`);
          },
        ),
      ),
    );
    writeFileSync(stateFile, JSON.stringify(state));
  }
  log(`${repo}: khớp ${jobs.length}, còn ${missing.size}`);
}

async function main() {
  if (!env.githubToken) throw new Error('Thiếu GITHUB_TOKEN trong .env');
  log(`cần nhập ${missing.size}`);
  // đưa tên vào trước để thấy ngay trong thư viện, nội dung điền dần khi tìm ra repo gốc
  const names = [...missing].map((slug) => {
    const group = skillGroup('copilot', slug);
    return ['skills', `${group}/${slug}`.slice(0, 190), slug.slice(0, 190), group, '', SITE + slug];
  });
  if (names.length) {
    await db.query('INSERT IGNORE INTO library (type, slug, name, category, description, source_url) VALUES ?', [
      names,
    ]);
  }
  for (const repo of SEEDS) {
    await loadRepo(repo)
      .then(({ info }) => sweep(repo, info))
      .catch((e) => log(`${repo}: ${(e as Error).message}`));
  }
  let pages = 0;
  for (const slug of missing) {
    try {
      await sleep(DELAY_MS);
      log(`tải ${slug}`);
      const res = await get(SITE + slug);
      if (res.status === 429 || res.status >= 500) throw new Error(`trang ${res.status}`);
      const page = res.ok ? parseSkillPage(await res.text()) : null;
      if (!page) {
        done(slug, 'no-source');
        continue;
      }
      const { info, fresh } = await loadRepo(page.repo, page.branch);
      await save(slug, page.repo, page.branch, page.dir, info);
      done(slug, 'ok');
      // repo mới gặp: vét luôn, đỡ phải tải trang từng skill của nó
      if (fresh) await sweep(page.repo, info);
    } catch (e) {
      log(`${slug}: ${(e as Error).message}`);
      state[slug] = 'error';
    } finally {
      writeFileSync(stateFile, JSON.stringify(state));
      if (++pages % 25 === 0) {
        const count = Object.values(state).filter((value) => value === 'ok').length;
        log(`tải ${pages} trang, đã nhập ${count}, còn ${missing.size}, ${repos.size} repo`);
      }
    }
  }
  log('xong');
}

main()
  .catch((e) => {
    log(`lỗi: ${(e as Error).stack ?? e}`);
    process.exitCode = 1;
  })
  .finally(() => db.end());
