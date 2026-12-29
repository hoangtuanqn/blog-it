export const API_BASE_PATH = '/api';

export const API_ROUTES = {
  auth: {
    me: '/auth/me',
    logout: '/auth/logout',
    login: '/auth/login',
    register: '/auth/register',
    verify: '/auth/verify',
    forgot: '/auth/forgot',
    reset: '/auth/reset',
    google: '/auth/google',
    github: '/auth/github',
  },
  page: (slug: string) => `/pages/${encodeURIComponent(slug)}`,
  posts: {
    list: '/posts',
    find: '/posts/find',
    detail: (slug: string) => `/posts/${encodeURIComponent(slug)}`,
    comments: (slug: string) => `/posts/${encodeURIComponent(slug)}/comments`,
  },
  agent: { saved: '/agent/saved', claimContext: '/agent/claim/context', claimComplete: '/agent/claim/complete' },
  oauth: {
    context: '/oauth/authorize/context',
    decision: '/oauth/authorize/decision',
  },
  contact: '/contact',
  glossary: '/glossary',
  glossaryTerm: (slug: string) => `/glossary/${encodeURIComponent(slug)}`,
  series: '/series',
  seriesDetail: (slug: string) => `/series/${encodeURIComponent(slug)}`,
  repos: '/repos',
  repo: (slug: string) => `/repos/${encodeURIComponent(slug)}`,
  coffee: '/coffee',
  repoSlugs: '/repos/slugs',
  repoNames: '/repos/names',
  library: '/library',
  librarySlugs: '/library/slugs',
  libraryItem: (type: string, slug: string) => `/library/item?type=${type}&slug=${encodeURIComponent(slug)}`,
  starRepos: '/skills',
  interview: {
    topics: '/interview/topics',
    plans: '/interview/plans',
    sitemap: '/interview/sitemap',
    set: (topic: string, set: string) => `/interview/sets/${encodeURIComponent(topic)}/${encodeURIComponent(set)}`,
    question: (topic: string, set: string, slug: string) =>
      `/interview/questions/${[topic, set, slug].map(encodeURIComponent).join('/')}`,
    view: (id: number) => `/interview/views/${id}`,
    search: '/interview/search',
    review: '/interview/review',
    allAttempts: '/interview/attempts',
    mock: '/interview/mock',
    feedback: '/interview/feedback',
    talk: (id: number) => `/interview/talk/${id}`,
    transcribe: '/interview/transcribe',
    forPost: (slug: string) => `/interview/for-post/${encodeURIComponent(slug)}`,
    // 0 là câu nghe thử
    voice: (id: number) => `/interview/voice/${id}`,
    orders: '/interview/orders',
    order: (code: string) => `/interview/orders/${encodeURIComponent(code)}`,
    vip: '/interview/vip',
    grade: (id: number) => `/interview/grade/${id}`,
    attempts: (id: number) => `/interview/attempts/${id}`,
  },
  adClick: (id: number) => `/ads/${id}/click`,
  tags: '/tags',
  categories: '/categories',
  comments: {
    detail: (id: number) => `/comments/${id}`,
    report: (id: number) => `/comments/${id}/report`,
  },
  admin: {
    stats: '/admin/stats',
    aiUsage: '/admin/ai-usage',
    categories: '/admin/categories',
    postsBulk: '/admin/posts-bulk',
    pagesBulk: '/admin/pages-bulk',
    pages: '/admin/pages',
    page: (id: string) => `/admin/pages/${encodeURIComponent(id)}`,
    fbPosts: '/admin/fb-posts',
    fbPost: (id: number) => `/admin/fb-posts/${id}`,
    ads: '/admin/ads',
    ad: (id: number) => `/admin/ads/${id}`,
    posts: '/admin/posts',
    post: (id: string) => `/admin/posts/${encodeURIComponent(id)}`,
    comments: '/admin/comments',
    commentStatus: (id: number) => `/admin/comments/${id}/status`,
    commentDismiss: (id: number) => `/admin/comments/${id}/dismiss`,
    users: '/admin/users',
    orders: '/admin/orders',
    newRepos: '/admin/new-repos',
    activateOrder: (code: string) => `/admin/orders/${encodeURIComponent(code)}/activate`,
    feedback: '/admin/feedback',
    feedbackItem: (id: number) => `/admin/feedback/${id}`,
    messages: '/admin/messages',
    message: (id: number) => `/admin/messages/${id}`,
    messageRead: (id: number) => `/admin/messages/${id}/read`,
    tags: '/admin/tags',
    tag: (name: string) => `/admin/tags/${encodeURIComponent(name)}`,
    media: '/admin/media',
    mediaFile: (folder: string, name: string) => `/admin/media?${new URLSearchParams({ folder, name })}`,
  },
  me: {
    profile: '/me',
    comments: '/me/comments',
    history: '/me/history',
    read: '/me/read',
    forYou: '/me/for-you',
    notify: '/me/notify',
    saved: '/me/saved',
    savedSync: '/me/saved/sync',
    savedItem: (id: string) => `/me/saved/${encodeURIComponent(id)}`,
  },
  notifyUnsubscribe: '/notify/unsubscribe',
} as const;

export const QUERY_KEYS = {
  me: ['me'],
  comments: (slug: string) => ['comments', slug],
  forYou: (limit: number) => ['for-you', limit],
  savedPosts: ['saved-posts'],
  myComments: ['my-comments'],
  history: ['history'],
  notify: ['notify'],
  tags: ['tags'],
} as const;

// Một danh sách cho mọi menu: thanh trên (desktop), thanh đáy và menu ☰ (mobile).
export const NAV_ITEMS = [
  { href: '/', label: 'Bài viết', desktop: false, d: 'M3 11l9-8 9 8v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1V11z' },
  { href: '/topics', label: 'Chủ đề', d: 'M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z' },
  { href: '/series', label: 'Series', d: 'M12 3l9 5-9 5-9-5 9-5zM3 13l9 5 9-5' },
  { href: '/phong-van', label: 'Phỏng vấn', d: 'M4 4h16v12H9l-5 4V4zM9 9h6M9 12h4' },
  { href: '/kho-repo', label: 'Kho Repo', d: 'M5 20V5a2 2 0 0 1 2-2h12v18H7a2 2 0 0 1-2-2 2 2 0 0 1 2-2h12' },
  { href: '/ai-templates', label: 'AI Templates', bottom: false, d: 'M13 2L4 14h7l-1 8 9-12h-7l1-8z' },
  { href: '/saved', label: 'Đã lưu', desktop: false, badge: true, d: 'M6 3h12v18l-6-4-6 4V3z' },
  // thanh đáy chỉ đủ chỗ cho 6 mục
  { href: '/about', label: 'Về mình', bottom: false, d: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21a8 8 0 0 1 16 0' },
] as const;

export const STORAGE_KEYS = {
  authed: 'authed',
  saved: 'saved',
  reading: 'reading',
  welcome: 'welcome',
  coffeeHiddenUntil: 'coffee-hidden-until',
  savedSynced: 'saved-synced',
  practiced: 'pv-practiced',
  hideAnswer: 'pv-hide-answer',
  voice: 'pv-voice',
  draft: (questionId: number) => `pv-draft-${questionId}`,
} as const;

export const EVENTS = {
  openLogin: 'open-login',
  savedChange: 'saved-change',
} as const;

export const REVALIDATE_SECONDS = 3600;

export const PAGE_SIZE = {
  home: 13,
  homeMore: 12,
  header: 100,
  notFound: 6,
  feed: 20,
  tag: 50,
  search: 20,
  sitemap: 1000,
  forYouWidget: 3,
  forYouFeed: 12,
} as const;

export const DEFAULT_COMMENT_MAX = 1000;
export const QUERY_STALE_MS = 60_000;

export const COPY_FEEDBACK_MS = 1500;
export const TOAST_MS = 5000;
export const SWIPE_THRESHOLD_PX = 60;
export const BACK_TO_TOP_REVEAL_SCROLL_PX = 500;
export const BACK_TO_TOP_DURATION_MS = 900;
export const MENU_ANIMATION_MS = 280;
export const TOOLBAR_REVEAL_SCROLL_PX = 200;
export const READ_SCALE = { min: 1, max: 1.4, step: 0.05 };
export const ACTIVE_HEADING_OFFSET_PX = 140;
export const COMMENT_NEAR_LIMIT_RATIO = 0.9;

export const MCP = {
  name: 'tuanitz-blog',
  version: '1.0.0',
  maxLimit: 50,
  defaultLimit: 10,
  maxBodyBytes: 16_384,
  personalTools: ['my_saved_posts'],
  scope: 'saved:read',
  rateLimit: { max: 60, windowMs: 60_000 },
  rateLimitMaxKeys: 5000,
} as const;

export const AGENT_SEARCH = {
  path: '/.well-known/search',
  maxQueryLength: 200,
  maxResults: 10,
  rateLimit: { max: 30, windowMs: 60_000 },
  documentation: 'https://developers.cloudflare.com/ai-search/how-to/search-for-agents/',
  instructions:
    'Search the whole site with this endpoint using keywords or a natural-language query instead of crawling pages. Results are returned in Markdown.',
} as const;

export const SEARCH_DEBOUNCE_MS = 350;
// trang kế đã tải sẵn nên hiện tức thì; giữ khung chờ đủ lâu để người đọc thấy có thêm thẻ
export const LOAD_MORE_MS = 700;
export const ADMIN_PAGE_SIZE = 20;
export const MEDIA_PAGE_SIZE = 60;
// trùng ADMIN_LIST_LIMIT của backend: danh sách gợi ý trong trình soạn thảo
export const ADMIN_OPTIONS_SIZE = 200;

// tốc độ đọc của người phỏng vấn, 1 là tốc độ gốc
export const SPEECH_RATE = 1.1;

/** Lời chào đầu buổi phỏng vấn; phải khớp VOICE.intro ở backend. */
export const INTRO =
  'Chào bạn. Mình là Tech Lead, người sẽ làm khó bạn hôm nay. Mình hỏi, bạn trả lời thành tiếng, nói xong cứ dừng lại là mình nghe hiểu. Bí quá thì mình cười một chút thôi, đừng giận nhé. Bắt đầu nào.';

// cửa sổ giải thích thuật ngữ
export const TERM_POPOVER = { maxWidth: 320, margin: 8, gap: 8 } as const;

/** Dưới ngưỡng này trang bị coi là mỏng: noindex và không đưa vào sitemap. */
export const MIN_INDEXABLE = { categoryPosts: 3, interviewQuestions: 5 };

/** Ước lượng chỗ Facebook cắt bài và hiện “Xem thêm” trong feed (chưa đo chính xác). */
export const FB_PREVIEW = { lines: 3, chars: 300 };
// khớp với FB_POST ở backend
export const BRAND_HASHTAGS = ['#tuanitz', '#mstsoftware'];
export const SOCIAL_LIMITS = {
  personal: { body: 20000, hashtags: 0 },
  tiktok: { body: 2200, hashtags: 5 },
  youtube: { body: 5000, hashtags: 60, title: 100 },
};

// khớp với COFFEE ở backend
export const COFFEE = { codePrefix: 'CF', codeDigits: 8, nameMax: 60, messageMax: 200, pollMs: 4000 };

// khóa phải khớp FEEDBACK ở backend
export const FEEDBACK_REASONS = {
  voice: 'Không nghe được giọng Tech Lead',
  transcript: 'Chép sai lời mình nói',
  grading: 'AI chấm điểm không đúng',
  question: 'Câu hỏi sai hoặc lạc đề',
  other: 'Lỗi khác',
};
export const FEEDBACK_STATUSES = { new: 'Mới', processing: 'Đang xử lý', resolved: 'Đã xử lý', dismissed: 'Bỏ qua' };
export const FEEDBACK_MAX = 1000;
