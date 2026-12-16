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
  /** chỉ có ở GET /api/posts/:slug */
  content_md?: string;
  related?: Post[];
};

export type PostList = { items: Post[]; total: number };
export type NameCount = { name: string; count: number };
export type Tag = NameCount;
export type Category = NameCount;

/** Dữ liệu tối thiểu để vẽ PostCard (bài thật hoặc bài mẫu đều quy về dạng này). */
export type CardPost = {
  href: string;
  category: string;
  title: string;
  desc?: string;
  minutes: number;
  dateLabel: string; // dd/mm/yyyy
  dateIso: string; // yyyy-mm-dd
  thumb: string;
};
