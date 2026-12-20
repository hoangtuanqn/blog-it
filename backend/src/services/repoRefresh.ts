import db from '~/db';
import { readmeBadges } from '~/services/repoBadges';

// đếm commit tốn tài nguyên, lô lớn hơn dễ bị GitHub cắt
const BATCH = 25;
const ATTEMPTS = 3;
const RETRY_MS = 60 * 1000;
// fetch treo sẽ giữ khóa flock, các lượt cron sau đều bị bỏ
const TIMEOUT_MS = 60 * 1000;

type Meta = {
  nameWithOwner: string;
  stargazerCount: number;
  description: string | null;
  openGraphImageUrl: string;
  pushedAt: string | null;
  createdAt: string;
  isArchived: boolean;
  primaryLanguage: { name: string } | null;
  forkCount: number;
  homepageUrl: string | null;
  diskUsage: number | null;
  issues: { totalCount: number };
  pullRequests: { totalCount: number };
  watchers: { totalCount: number };
  licenseInfo: { spdxId: string } | null;
  defaultBranchRef: { name: string; target: { history?: { totalCount: number } } } | null;
  latestRelease: { tagName: string; publishedAt: string | null } | null;
  upper: { text?: string | null } | null;
  lower: { text?: string | null } | null;
} | null;

const FIELDS =
  'nameWithOwner stargazerCount description openGraphImageUrl pushedAt createdAt isArchived primaryLanguage { name } ' +
  'forkCount homepageUrl diskUsage issues(states: OPEN) { totalCount } pullRequests(states: OPEN) { totalCount } ' +
  'watchers { totalCount } licenseInfo { spdxId } latestRelease { tagName publishedAt } ' +
  'defaultBranchRef { name target { ... on Commit { history { totalCount } } } } ' +
  'upper: object(expression: "HEAD:README.md") { ... on Blob { text } } ' +
  'lower: object(expression: "HEAD:readme.md") { ... on Blob { text } }';

const sleep = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

/** Thử lại khi GitHub chặn tạm hoặc lỗi mạng; 401 thì dừng ngay vì token hỏng. */
export async function fetchBatch<T = Meta>(query: string, token: string, wait: typeof sleep = sleep) {
  for (let attempt = 1; ; attempt++) {
    let error: string;
    let retryAfter = 0;
    try {
      const res = await fetch('https://api.github.com/graphql', {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}`, 'User-Agent': 'repo-import' },
        body: JSON.stringify({ query }),
        signal: AbortSignal.timeout(TIMEOUT_MS),
      });
      const text = await res.text();
      retryAfter = Number(res.headers.get('retry-after')) * 1000;
      error = `GitHub GraphQL lỗi ${res.status}: ${text.slice(0, 300)}`;
      if (res.status === 401) return { error, fatal: true };
      const data = res.ok ? (JSON.parse(text) as { data?: Record<string, T> }).data : undefined;
      if (data) return { data };
    } catch (e) {
      error = `GitHub GraphQL lỗi: ${(e as Error).message}`;
    }
    if (attempt === ATTEMPTS) return { error };
    await wait(retryAfter || RETRY_MS * attempt);
  }
}

/**
 * `list` là [owner/name, nhóm]; repo đã bị xóa trên GitHub thì giữ nguyên dòng cũ. Không đụng tới summary và tags. Lô
 * lỗi được ghi vào `errors`, các lô còn lại vẫn chạy.
 */
export async function saveRepos(list: [string, string][], token: string, wait = sleep) {
  let saved = 0;
  const errors: string[] = [];
  for (let i = 0; i < list.length; i += BATCH) {
    const batch = list.slice(i, i + BATCH);
    const query = batch
      .map(([full], j) => {
        const [owner, name] = full.split('/');
        return `r${j}: repository(owner: ${JSON.stringify(owner)}, name: ${JSON.stringify(name)}) { ${FIELDS} }`;
      })
      .join('\n');
    const { data, error, fatal } = await fetchBatch(`{ ${query} }`, token, wait);
    if (!data) {
      errors.push(`lô ${i / BATCH + 1}: ${error}`);
      if (fatal) break;
      continue;
    }
    for (const [j, [, category]] of batch.entries()) {
      const repo = data[`r${j}`];
      if (!repo) continue;
      await db.query(
        `INSERT INTO repos (full_name, category, language, stars, description, cover, pushed_at, born_at, archived, meta)
         VALUES (?,?,?,?,?,?,?,?,?,?)
         ON DUPLICATE KEY UPDATE language = VALUES(language), stars = VALUES(stars), description = VALUES(description),
         cover = VALUES(cover), pushed_at = VALUES(pushed_at), born_at = VALUES(born_at), archived = VALUES(archived), meta = VALUES(meta)`,
        [
          repo.nameWithOwner,
          category,
          repo.primaryLanguage?.name ?? '',
          repo.stargazerCount,
          (repo.description ?? '').slice(0, 500),
          repo.openGraphImageUrl,
          repo.pushedAt ?? '',
          repo.createdAt,
          repo.isArchived,
          JSON.stringify({
            forks: repo.forkCount,
            issues: repo.issues.totalCount,
            pulls: repo.pullRequests.totalCount,
            watchers: repo.watchers.totalCount,
            license: repo.licenseInfo?.spdxId ?? '',
            branch: repo.defaultBranchRef?.name ?? '',
            commits: repo.defaultBranchRef?.target.history?.totalCount ?? 0,
            release: repo.latestRelease?.tagName ?? '',
            releasedAt: repo.latestRelease?.publishedAt ?? '',
            homepage: repo.homepageUrl ?? '',
            sizeKb: repo.diskUsage ?? 0,
            badges: readmeBadges(repo.upper?.text ?? repo.lower?.text ?? ''),
          }),
        ],
      );
      saved++;
    }
  }
  return { saved, errors };
}
