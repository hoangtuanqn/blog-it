export type Post = {
  id: string;
  slug: string;
  title: string;
  meta_description: string;
  lede?: string | null;
  category: string;
  tags: string[];
  read_minutes: number;
  thumbnail: string;
  author: string;
  created_at: string;
  updated_at: string;
  /** Chỉ có ở GET /api/posts/:slug */
  content_md?: string;
  related?: Post[];
  ads?: Ad[];
  series?: PostSeries | null;
};

export type SeriesPostRef = {
  slug: string;
  title: string;
  position: number;
};

export type PostSeries = {
  slug: string;
  title: string;
  planned_count: number;
  position: number;
  posts: SeriesPostRef[];
};

export type SeriesSummary = {
  id: number;
  slug: string;
  title: string;
  description: string;
  thumbnail: string;
  planned_count: number;
  post_count: number;
  first_post_slug: string | null;
  created_at: string;
  updated_at: string;
};

export type SeriesDetail = Omit<SeriesSummary, 'post_count' | 'first_post_slug'> & {
  posts: (Post & { position: number })[];
};

export type Ad = { id: number; title: string; link: string; image: string; image_wide: string };
export type AdminAd = Ad & { keywords: string; active: number; clicks: number };

export type FbMode = 'personal' | 'tiktok' | 'youtube';
export type FbPost = {
  id: number;
  title: string;
  mode: FbMode;
  postSlug: string;
  body: string;
  firstComment: string;
  updatedAt: string;
};

export type PostList = { items: Post[]; total: number };
export type NameCount = { name: string; count: number };
export type Tag = NameCount;
export type Category = NameCount;

export type CardPost = {
  href: string;
  category: string;
  title: string;
  desc?: string;
  minutes: number;
  dateLabel: string;
  dateIso: string;
  thumb: string;
};

export type Me = { id: number; email: string; name: string; picture: string; isAdmin: boolean; vip: boolean };

export type CommentItem = {
  id: number;
  body: string;
  createdAt: string;
  author: { name: string; picture: string; vip: boolean };
  mine: boolean;
  pending: boolean;
  rejected: boolean;
  replies?: CommentItem[];
};

export type CommentList = { items: CommentItem[]; total: number; max?: number };

export type MyComment = { id: number; body: string; status: string; createdAt: string; slug: string; title: string };
export type ReadEntry = { slug: string; title: string; readCount: number; lastReadAt: string };
export type AdminStats = {
  published: number;
  drafts: number;
  pages: number;
  users: number;
  comments: number;
  reports: number;
  unread: number;
  feedback: number;
  top: { slug: string; title: string; reads_count: number }[];
};
export type PostStatus = 'draft' | 'published' | 'trash';
export type PostInput = {
  slug: string;
  title: string;
  meta_description: string;
  lede: string;
  category: string;
  thumbnail: string;
  author: string;
  status: PostStatus;
  content_md: string;
  created_at: string;
  tags: string[];
};
export type Paged<T> = { items: T[]; total: number };
export type ContentPage<T> = Paged<T> & { counts: Record<PostStatus | 'all', number>; months: string[] };
export type AdminPost = PostInput & { id: string; updated_at: string; comments?: number };
export type StaticPageData = {
  slug: string;
  title: string;
  meta_description: string;
  content_md: string;
  updated_at: string;
};
export type AdminComment = {
  id: number;
  body: string;
  status: string;
  createdAt: string;
  name: string;
  picture: string;
  vip: number;
  slug: string;
  title: string;
  reports: number;
};
export type AdminUser = {
  id: number;
  picture: string;
  vip: number;
  name: string;
  email: string;
  createdAt: string;
  lastLoginAt: string;
  comments: number;
};
export type ContactMessage = {
  id: number;
  name: string;
  email: string;
  message: string;
  readAt: string | null;
  createdAt: string;
};
export type MediaFile = { folder: string; name: string; url: string };
export type ForYouResult = { items: Post[]; personalized: boolean };
export type NotifyState = { status: 'off' | 'active'; topics: string[]; email: string };
export type Credentials = Record<string, string>;

export type AdminOrder = {
  id: number;
  code: string;
  months: number;
  amount: number;
  status: 'pending' | 'paid';
  sepayId: number | null;
  createdAt: string;
  expiresAt: string | null;
  name: string;
  email: string;
  ended: number | null;
  overdue: number;
};

export type Repo = {
  name: string;
  category: string;
  language: string;
  stars: number;
  description: string;
  summary: string | null;
  cover: string;
  tags: string;
  archived: number;
  slug: string;
  pushedAt: string;
};

export type RepoDetail = Repo & {
  categoryLabel: string;
  detail: {
    intro: string;
    points: string[];
    audience?: string[];
    when?: string[];
    note?: string;
    guide?: string;
  } | null;
  bornAt: string;
  meta: {
    forks: number;
    issues: number;
    pulls: number;
    watchers: number;
    license: string;
    branch: string;
    commits: number;
    release: string;
    releasedAt: string;
    homepage: string;
    sizeKb: number;
    badges?: { src: string; alt: string }[];
  } | null;
  related: Repo[];
};

export type RepoList = {
  items: Repo[];
  total: number;
  perPage: number;
  all: number;
  categories: { key: string; label: string; group: string; count: number }[];
};

export type StarRepo = {
  source: string;
  repoSlug: string | null;
  summary: string | null;
  gain: number;
  stars: number;
  days: number;
};

export type LibraryCard = {
  type: string;
  slug: string;
  name: string;
  category: string;
  categoryLabel: string;
  description: string;
  /** Mô tả đã viết tiếng Việt */
  vi: boolean;
  author: string;
  downloads: number;
  weekly: number;
  sourceUrl: string;
};

type Facet = { key: string; label: string; count: number };

export type LibraryList = {
  type: string;
  items: LibraryCard[];
  total: number;
  all: number;
  page: number;
  perPage: number;
  types: Facet[];
  categories: Facet[];
};

export type LibraryDetail = LibraryCard & {
  typeLabel: string;
  install: string;
  content: string | null;
  files: string[];
  /** Phần giải thích viết tay bằng tiếng Việt, chưa phải mục nào cũng có */
  detailVi: { use: string; when: string[]; need: string; ask: string; note: string } | null;
  related: LibraryCard[];
};

export type AiPeriod = { searches: number; searchUsd: number; indexUsd: number };
export type AiUsage = { today: AiPeriod; month: AiPeriod; dailyBudgetUsd: number };

export type GlossaryTerm = { slug: string; term: string; short_desc: string };
export type GlossaryDetail = GlossaryTerm & { body_md: string };
export type GlossaryMap = Record<string, Pick<GlossaryTerm, 'term' | 'short_desc'>>;

export type InterviewFeedback = {
  id: number;
  label: string;
  rating: number | null;
  score: string | null;
  reason: string;
  message: string;
  status: string;
  adminNote: string;
  createdAt: string;
  name: string;
  email: string;
  question: string | null;
};
