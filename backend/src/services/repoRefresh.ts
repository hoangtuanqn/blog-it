import type { RowDataPacket } from 'mysql2';
import { env } from '~/config/env';
import { REPO_REFRESH_MS } from '~/config/repoCategories';
import db from '~/db';
import { readmeBadges } from '~/services/repoBadges';

// đếm commit tốn tài nguyên, lô lớn hơn dễ bị GitHub cắt
const BATCH = 25;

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

/** `list` là [owner/name, nhóm]; repo đã bị xóa trên GitHub thì giữ nguyên dòng cũ. Không đụng tới summary và tags. */
export async function saveRepos(list: [string, string][], token: string) {
  let saved = 0;
  for (let i = 0; i < list.length; i += BATCH) {
    const batch = list.slice(i, i + BATCH);
    const query = batch
      .map(([full], j) => {
        const [owner, name] = full.split('/');
        return `r${j}: repository(owner: ${JSON.stringify(owner)}, name: ${JSON.stringify(name)}) { ${FIELDS} }`;
      })
      .join('\n');
    const res = await fetch('https://api.github.com/graphql', {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}`, 'User-Agent': 'repo-import' },
      body: JSON.stringify({ query: `{ ${query} }` }),
    });
    const { data } = (await res.json()) as { data?: Record<string, Meta> };
    if (!data) throw new Error(`GitHub GraphQL lỗi ${res.status}`);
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
  return saved;
}

/** Cập nhật số liệu lúc khởi động và theo chu kỳ REPO_REFRESH_MS; không đặt GITHUB_TOKEN thì thôi. */
export function scheduleRepoRefresh() {
  const token = env.githubToken;
  if (!token) return;
  const run = async () => {
    const [rows] = await db.query<RowDataPacket[]>('SELECT full_name, category FROM repos');
    const saved = await saveRepos(
      rows.map((row) => [row.full_name, row.category]),
      token,
    );
    console.info(`[repos] cập nhật ${saved}/${rows.length} repo`);
  };
  const safe = () => void run().catch((e) => console.error('[repos] cập nhật lỗi', e.message));
  safe();
  setInterval(safe, REPO_REFRESH_MS).unref();
}
