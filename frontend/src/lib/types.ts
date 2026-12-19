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
};

export type Ad = { id: number; title: string; link: string; image: string; image_wide: string };
export type AdminAd = Ad & { keywords: string; active: number; clicks: number };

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
