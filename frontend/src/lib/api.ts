import { API_ROUTES, REVALIDATE_SECONDS } from '@/config/constants';
import { serverHttp } from './http';
import type {
  Category,
  GlossaryDetail,
  GlossaryMap,
  GlossaryTerm,
  Post,
  PostList,
  StaticPageData,
  Tag,
  RepoList,
  LibraryList,
  LibraryCard,
  LibraryDetail,
  StarRepo,
  RepoDetail,
  SeriesSummary,
  SeriesDetail,
} from './types';

type NextFetchOptions = RequestInit & { next?: { revalidate: number } };

async function get<T>(path: string, revalidate?: number): Promise<T | null> {
  const fetchOptions: NextFetchOptions = revalidate ? { next: { revalidate } } : { cache: 'no-store' };
  const res = await serverHttp.get<T>(path, { fetchOptions });
  if (res.status === 404) return null;
  return res.data;
}

async function list<T>(path: string, empty: T, revalidate?: number): Promise<T> {
  try {
    return (await get<T>(path, revalidate)) ?? empty;
  } catch {
    return empty;
  }
}

export type PostQuery = { category?: string; tag?: string; q?: string; limit?: number; offset?: number };

export function getPosts(query: PostQuery = {}, revalidate?: number): Promise<PostList> {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(query)) {
    if (value !== undefined && value !== '') params.set(key, String(value));
  }
  const qs = params.toString();
  return list<PostList>(`${API_ROUTES.posts.list}${qs ? `?${qs}` : ''}`, { items: [], total: 0 }, revalidate);
}

// chỉ lọc, không gọi LLM: agent bên ngoài tự đọc kết quả và suy luận
export const findPosts = (q: string) =>
  get<{ items: Post[] }>(`${API_ROUTES.posts.find}?${new URLSearchParams({ q, mode: 'retrieve' })}`);

/** Ném lỗi khi backend hỏng, để ISR giữ bản cũ thay vì cache một trang 404. */
export const getPage = (slug: string, revalidate?: number) => get<StaticPageData>(API_ROUTES.page(slug), revalidate);

export const getPost = (slug: string, revalidate?: number) => get<Post>(API_ROUTES.posts.detail(slug), revalidate);

export const getTags = async () => (await list<{ items: Tag[] }>(API_ROUTES.tags, { items: [] })).items;

export const getCategories = async (revalidate?: number) =>
  (await list<{ items: Category[] }>(API_ROUTES.categories, { items: [] }, revalidate)).items;

export const getGlossary = async () =>
  (await list<{ items: GlossaryTerm[] }>(API_ROUTES.glossary, { items: [] }, REVALIDATE_SECONDS)).items;

/** Lỗi API thì trả bảng rỗng: bài vẫn hiện, các [[thuật ngữ]] thành chữ thường. */
export const getGlossaryMap = async (): Promise<GlossaryMap> =>
  Object.fromEntries((await getGlossary()).map(({ slug, term, short_desc }) => [slug, { term, short_desc }]));

export const getGlossaryTerm = (slug: string) => get<GlossaryDetail>(API_ROUTES.glossaryTerm(slug), REVALIDATE_SECONDS);

export const getSeriesList = async () =>
  (await list<{ items: SeriesSummary[] }>(API_ROUTES.series, { items: [] })).items;

export const getSeries = (slug: string) => get<SeriesDetail>(API_ROUTES.seriesDetail(slug));

export type AgentSaved = { status: number; posts: Post[] };

export async function getAgentSaved(token: string): Promise<AgentSaved> {
  const res = await serverHttp.get<{ items: Post[] }>(API_ROUTES.agent.saved, {
    headers: { Authorization: `Bearer ${token}` },
    validateStatus: () => true,
    fetchOptions: { cache: 'no-store' },
  });
  return { status: res.status, posts: res.status === 200 ? res.data.items : [] };
}

export const getRepos = (query: Record<string, string>) =>
  list<RepoList>(`${API_ROUTES.repos}?${new URLSearchParams(query)}`, {
    items: [],
    total: 0,
    perPage: 1,
    all: 0,
    categories: [],
  });

export const getRepo = (slug: string) => get<RepoDetail>(API_ROUTES.repo(slug), REVALIDATE_SECONDS);

export const getRepoSlugs = async () =>
  (await list<{ items: string[] }>(API_ROUTES.repoSlugs, { items: [] }, REVALIDATE_SECONDS)).items;

export const getRepoNames = async () =>
  (
    await list<{ items: { name: string; slug: string; category: string }[] }>(
      API_ROUTES.repoNames,
      { items: [] },
      REVALIDATE_SECONDS,
    )
  ).items;

export type Coffee = { account: string; bank: string; holder: string; qr: string };

export const getCoffee = () => get<Coffee>(API_ROUTES.coffee);

export const getLibrary = (query: Record<string, string>) =>
  list<LibraryList>(`${API_ROUTES.library}?${new URLSearchParams(query)}`, {
    type: 'skills',
    items: [],
    total: 0,
    all: 0,
    page: 1,
    perPage: 24,
    types: [],
    categories: [],
  });

export const getLibraryItem = (type: string, slug: string) =>
  get<LibraryDetail>(API_ROUTES.libraryItem(type, slug), REVALIDATE_SECONDS);

export const getLibrarySlugs = () =>
  list<{ items: Pick<LibraryCard, 'type' | 'slug'>[] }>(API_ROUTES.librarySlugs, { items: [] }, REVALIDATE_SECONDS);

export const getStarRepos = () => list<{ items: StarRepo[] }>(API_ROUTES.starRepos, { items: [] });
