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

export type Me = { id: number; email: string; name: string; picture: string; isAdmin: boolean };

export type CommentItem = {
  id: number;
  body: string;
  createdAt: string;
  author: { name: string; picture: string };
  mine: boolean;
  replies?: CommentItem[];
};

export type CommentList = { items: CommentItem[]; total: number; max?: number };

export type MyComment = { id: number; body: string; status: string; createdAt: string; slug: string; title: string };
export type ReadEntry = { slug: string; title: string; readCount: number; lastReadAt: string };
export type ReportedComment = {
  id: number;
  body: string;
  status: string;
  slug: string;
  name: string;
  reports: number;
  lastReportAt: string;
};
export type ForYouResult = { items: Post[]; personalized: boolean };
export type NotifyState = { status: 'off' | 'active'; topics: string[]; email: string };
export type Credentials = Record<string, string>;
