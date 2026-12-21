// Nhập skill có trên getclaudeskills.com mà thư viện chưa có, lấy thẳng từ repo GitHub gốc.
// Bản chạy song song: nhiều worker cùng xử lý (tải trang -> tìm repo -> lưu), nhưng
// mọi request tới getclaudeskills.com vẫn đi qua MỘT cổng chung giãn cách SITE_INTERVAL_MS.
// Ngắt rồi chạy lại là làm tiếp:
//   npx tsx scripts/import-skill-directory.ts <missing.tsv> <state.json>
// Tuỳ chỉnh qua biến môi trường:
//   CRAWL_WORKERS (mặc định 16)  SITE_INTERVAL_MS (mặc định 1000)  GH_CONCURRENCY (mặc định 24)
import { appendFileSync, existsSync, readFileSync, writeFileSync } from 'node:fs';
import { setTimeout as sleep } from 'node:timers/promises';
import { env } from '~/config/env';
import db from '~/db';
import { BINARY, frontmatter, isRestricted, skillGroup } from '~/services/library';
import { matchSlugs, parseSkillPage } from '~/services/skillDirectory';

const SITE = 'https://www.getclaudeskills.com/skills/';
const SITE_INTERVAL_MS = Number(process.env.SITE_INTERVAL_MS ?? 1000); // giãn cách TOÀN CỤC giữa 2 request tới site
const SITE_BACKOFF_MS = 30 * 1000; // gặp 429/5xx thì cả hệ thống nghỉ chừng này
const WORKERS = Number(process.env.CRAWL_WORKERS ?? 16); // số skill xử lý đồng thời
const GH_CONCURRENCY = Number(process.env.GH_CONCURRENCY ?? 24); // số request GitHub đồng thời (trần chung)
const SEED_PARALLEL = Number(process.env.SEED_PARALLEL ?? 5); // số repo lớn vét cùng lúc
const TIMEOUT_MS = 60 * 1000;
const MAX_FILES = 200;
const PARALLEL = Number(process.env.SWEEP_PARALLEL ?? 24); // số skill lưu đồng thời trong MỖI lượt vét repo
const DB_CONCURRENCY = Number(process.env.DB_CONCURRENCY ?? 12); // trần query đồng thời (nên <= connectionLimit của pool)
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
const repos = new Map<string, Promise<Repo>>(); // lưu Promise để nhiều worker cùng cần 1 repo chỉ tải 1 lần
const licenses = new Map<string, Promise<boolean>>();

function log(message: string) {
  const line = `${new Date().toISOString()} ${message}`;
  console.log(line);
  appendFileSync(stateFile.replace(/\.json$/, '.log'), `${line}\n`);
}

// ---------- tiện ích điều phối ----------

// Semaphore: tối đa `limit` tác vụ chạy cùng lúc, chuyền slot thẳng cho người đợi (không bị lọt slot)
function semaphore(limit: number) {
  let active = 0;
  const waiting: (() => void)[] = [];
  return async <T>(fn: () => Promise<T>): Promise<T> => {
    if (active >= limit) await new Promise<void>((resolve) => waiting.push(resolve));
    else active++;
    try {
      return await fn();
    } finally {
      const next = waiting.shift();
      if (next) next();
      else active--;
    }
  };
}

// Chạy `items` với tối đa `limit` việc cùng lúc
async function mapPool<T>(items: T[], limit: number, fn: (item: T) => Promise<void>) {
  let index = 0;
  await Promise.all(
    Array.from({ length: Math.min(limit, items.length) }, async () => {
      while (index < items.length) await fn(items[index++]);
    }),
  );
}

// Lưu state: ghi đồng bộ nhưng không quá 1 lần / 2 giây; cuối chương trình flush lần cuối
let lastFlush = 0;
function flush(force = false) {
  if (!force && Date.now() - lastFlush < 2000) return;
  lastFlush = Date.now();
  writeFileSync(stateFile, JSON.stringify(state));
}

// ---------- HTTP ----------

const ghSlot = semaphore(GH_CONCURRENCY);
const dbSlot = semaphore(DB_CONCURRENCY);
const sweeping = new Set<Promise<void>>(); // các lượt vét repo chạy nền, chờ hết trước khi kết thúc
let ghResumeAt = 0; // GitHub hết lượt: mọi request cùng đợi tới mốc này, không ai gọi dồn
let siteNext = 0; // mốc sớm nhất được phép gọi site tiếp theo

// Cổng chung cho getclaudeskills.com: dù bao nhiêu worker, các request vẫn cách nhau SITE_INTERVAL_MS
async function siteGate() {
  const now = Date.now();
  const at = Math.max(now, siteNext);
  siteNext = at + SITE_INTERVAL_MS;
  if (at > now) await sleep(at - now);
}

function siteBackoff(reason: string) {
  const until = Date.now() + SITE_BACKOFF_MS;
  if (until > siteNext) {
    siteNext = until;
    log(`site ${reason}, cả hệ thống nghỉ ${SITE_BACKOFF_MS / 1000}s`);
  }
}

async function get(url: string, headers: Record<string, string> = {}): Promise<Response> {
  for (;;) {
    const wait = ghResumeAt - Date.now();
    if (wait > 0) await sleep(wait);
    const res = await ghSlot(() =>
      fetch(url, {
        headers: { 'User-Agent': 'repo-import', ...headers },
        signal: AbortSignal.timeout(TIMEOUT_MS),
      }),
    );
    // GitHub hết lượt gọi: đặt mốc mở lại chung cho mọi request rồi gọi lại
    if ((res.status === 403 || res.status === 429) && res.headers.get('x-ratelimit-remaining') === '0') {
      const resumeAt = Number(res.headers.get('x-ratelimit-reset')) * 1000 + 5000;
      if (resumeAt > ghResumeAt) {
        ghResumeAt = resumeAt;
        log(`GitHub hết lượt, đợi ${Math.ceil((resumeAt - Date.now()) / 60000)} phút`);
      }
      continue;
    }
    // secondary rate limit (hay gặp khi tăng song song): GitHub bảo đợi retry-after giây
    if (!url.startsWith(SITE) && (res.status === 403 || res.status === 429) && res.headers.has('retry-after')) {
      const resumeAt = Date.now() + (Number(res.headers.get('retry-after')) || 60) * 1000 + 1000;
      if (resumeAt > ghResumeAt) {
        ghResumeAt = resumeAt;
        log(`GitHub giới hạn phụ, đợi ${Math.ceil((resumeAt - Date.now()) / 1000)}s`);
      }
      continue;
    }
    return res;
  }
}

const api = (path: string) =>
  get(`https://api.github.com/repos/${path}`, { Authorization: `Bearer ${env.githubToken}` });

async function raw(repo: string, branch: string, path: string) {
  const res = await get(`https://raw.githubusercontent.com/${repo}/${branch}/${encodeURI(path)}`);
  if (!res.ok) throw new Error(`GitHub ${res.status}: ${repo}/${path}`);
  return (await res.text()).replace(/\r\n/g, '\n');
}

// ---------- logic nhập ----------

// chỉ đọc LICENSE của thư mục skill và thư mục cha; repo lớn có hàng nghìn file LICENSE
async function restricted(repo: string, branch: string, path: string, files: string[]) {
  for (const file of files) {
    const folder = file.match(/^(.+)\/LICENSE[^/]*$/)?.[1];
    if (!folder || !path.startsWith(`${folder}/`)) continue;
    const key = `${repo}/${file}`;
    let verdict = licenses.get(key);
    if (!verdict) {
      verdict = raw(repo, branch, file).then(isRestricted);
      licenses.set(key, verdict);
      verdict.catch(() => licenses.delete(key)); // lỗi thì cho lần sau thử lại
    }
    if (await verdict) return true;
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
  await dbSlot(() =>
    db.query(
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
    ),
  );
  // bỏ dòng giữ chỗ chỉ có tên, nếu nó nằm ở nhóm khác
  await dbSlot(() => db.query("DELETE FROM library WHERE type = 'skills' AND source_url = ?", [SITE + slug]));
}

async function fetchRepo(repo: string, wanted?: string): Promise<Repo> {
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
  return { branch, copy: COPYABLE.includes(license?.spdx_id ?? ''), files };
}

// Nhiều worker cùng cần một repo: chỉ worker đến đầu tiên tải (fresh = true), số còn lại chờ chung kết quả
async function loadRepo(repo: string, wanted?: string) {
  let promise = repos.get(repo);
  const fresh = !promise;
  if (!promise) {
    promise = fetchRepo(repo, wanted);
    repos.set(repo, promise);
    promise.catch(() => repos.delete(repo)); // lỗi thì lần sau tải lại được
  }
  return { info: await promise, fresh };
}

function done(slug: string, result: string) {
  state[slug] = result;
  missing.delete(slug);
  flush();
}

// nhập mọi skill trong repo khớp tên còn thiếu
async function sweep(repo: string, info: Repo) {
  const owner = repo.split('/')[0];
  const jobs = info.files.flatMap((file) => {
    const dir = file.match(/^(.+)\/SKILL\.md$/)?.[1];
    if (!dir) return [];
    return matchSlugs(dir.split('/').pop()!, owner, missing).map((slug) => {
      // giữ chỗ ngay để thư mục trùng tên (hoặc worker khác) không nhập cùng slug hai lần
      missing.delete(slug);
      return { slug, dir };
    });
  });
  await mapPool(jobs, PARALLEL, ({ slug, dir }) =>
    save(slug, repo, info.branch, dir, info).then(
      () => done(slug, 'ok'),
      (e) => {
        log(`${slug}: ${(e as Error).message}`);
        if ((e as Error).message.startsWith('GitHub 404')) done(slug, 'gone');
        else missing.add(slug);
      },
    ),
  );
  flush(true);
  log(`${repo}: khớp ${jobs.length}, còn ${missing.size}`);
}

// ---------- chạy chính ----------

let pages = 0;

// lấy slug kế tiếp và "nhận" luôn (xoá khỏi missing) để worker khác không lấy trùng
function claim(): string | undefined {
  for (const slug of missing) {
    missing.delete(slug);
    return slug;
  }
  return undefined;
}

async function crawl(slug: string) {
  try {
    await siteGate();
    log(`tải ${slug}`);
    const res = await get(SITE + slug);
    if (res.status === 429 || res.status >= 500) {
      siteBackoff(`trả ${res.status}`);
      throw new Error(`trang ${res.status}`);
    }
    const page = res.ok ? parseSkillPage(await res.text()) : null;
    if (!page) {
      done(slug, 'no-source');
      return;
    }
    const { info, fresh } = await loadRepo(page.repo, page.branch);
    // repo có thể đã được worker khác vét mất slug này (nó đã ghi 'ok'), khi đó không lưu lại nữa
    if (state[slug] !== 'ok') {
      await save(slug, page.repo, page.branch, page.dir, info);
      done(slug, 'ok');
    }
    // repo mới gặp: vét luôn, đỡ phải tải trang từng skill của nó
    // chạy nền: worker này đi tải trang tiếp thay vì đứng chờ vét xong hàng nghìn skill
    if (fresh) {
      const job: Promise<void> = sweep(page.repo, info)
        .catch((e) => log(`${page.repo}: ${(e as Error).message}`))
        .finally(() => sweeping.delete(job));
      sweeping.add(job);
    }
  } catch (e) {
    log(`${slug}: ${(e as Error).message}`);
    // file gốc không còn trên GitHub thì thử lại cũng vậy: bỏ hẳn
    state[slug] = (e as Error).message.startsWith('GitHub 404') ? 'gone' : 'error';
  } finally {
    flush();
    if (++pages % 25 === 0) {
      const count = Object.values(state).filter((value) => value === 'ok').length;
      log(`tải ${pages} trang, đã nhập ${count}, còn ${missing.size}, ${repos.size} repo`);
    }
  }
}

async function worker() {
  for (let slug = claim(); slug; slug = claim()) await crawl(slug);
}

async function main() {
  if (!env.githubToken) throw new Error('Thiếu GITHUB_TOKEN trong .env');
  log(`cần nhập ${missing.size}, ${WORKERS} worker, site cách ${SITE_INTERVAL_MS}ms/request`);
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
  // vét các repo lớn trước, vài repo cùng lúc
  await mapPool(SEEDS, SEED_PARALLEL, (repo) =>
    loadRepo(repo)
      .then(({ info }) => sweep(repo, info))
      .catch((e) => log(`${repo}: ${(e as Error).message}`)),
  );
  // rồi tải trang các skill còn lại bằng WORKERS worker
  await Promise.all(Array.from({ length: WORKERS }, worker));
  await Promise.all(sweeping);
  flush(true);
  log('xong');
}

main()
  .catch((e) => {
    log(`lỗi: ${(e as Error).stack ?? e}`);
    process.exitCode = 1;
  })
  .finally(() => {
    flush(true);
    return db.end();
  });
