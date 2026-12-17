export const SECONDS_PER_DAY = 86400;

export const COOKIE = {
  session: 'sid',
  googleOauth: 'g_oauth',
  githubOauth: 'gh_oauth',
};

export const SESSION_DAYS = 30;
export const OAUTH_COOKIE_TTL_SEC = 600;
export const VERIFY_TOKEN_HOURS = 24;
export const RESET_TOKEN_HOURS = 1;
export const TOKEN_PATTERN = /^[A-Za-z0-9_-]{20,}$/;
export const NOTIFY_TOKEN_PATTERN = /^[a-f0-9]{32}$/;
export const OAUTH_STATE_BYTES = 16;

export const HOUR_MS = 3600e3;
export const LOGIN_WINDOW_MS = 15 * 60e3;
export const RATE_LIMIT_MAX_KEYS = 5000;
export const RATE_LIMIT = {
  register: { max: 10, windowMs: HOUR_MS },
  loginIp: { max: 20, windowMs: LOGIN_WINDOW_MS },
  loginMail: { max: 8, windowMs: LOGIN_WINDOW_MS },
  forgotIp: { max: 5, windowMs: HOUR_MS },
  forgotMail: { max: 3, windowMs: HOUR_MS },
  reset: { max: 10, windowMs: HOUR_MS },
  adClick: { max: 3, windowMs: HOUR_MS },
};

export const PASSWORD_MIN = 8;
export const PASSWORD_MAX = 200;
export const EMAIL_MAX = 255;
export const NAME_MAX = 60;
export const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
export const SCRYPT_KEY_LEN = 64;
export const SCRYPT_SALT_BYTES = 16;

export const COMMENTS_PER_MINUTE = 5;
export const REPORT_REASON_MAX = 255;
export const ADMIN_REPORTS_LIMIT = 100;

export const PAGINATION = {
  postsDefault: 20,
  postsMax: 100,
  forYouDefault: 6,
  forYouMax: 20,
};

export const ME = {
  commentsLimit: 50,
  historyLimit: 30,
  notifyTopicsMax: 30,
  savedSyncMax: 200,
  forYouCandidates: 100,
  savedWeight: 2,
  notifyTokenBytes: 16,
};

export const MEDIA_MAX_AGE = '30d';
export const DB_CONNECTION_LIMIT = 10;
export const DB_CHARSET = 'utf8mb4';
export const DEFAULT_SERVER_ERROR = 'Internal server error';

export const DIGEST = {
  minGapDays: 6,
  maxPosts: 10,
  sleepMs: 200,
  rateLimitStatus: 429,
};

export const MAIL = {
  apiUrl: 'https://api.resend.com/emails',
  verifyTtlLabel: '24 giờ',
  resetTtlLabel: '1 giờ',
  excerptLength: 160,
  errorBodyLength: 200,
};

export const OAUTH = {
  googleAuthUrl: 'https://accounts.google.com/o/oauth2/v2/auth',
  googleTokenUrl: 'https://oauth2.googleapis.com/token',
  googleScope: 'openid email profile',
  googleIssuers: ['https://accounts.google.com', 'accounts.google.com'],
  githubAuthUrl: 'https://github.com/login/oauth/authorize',
  githubTokenUrl: 'https://github.com/login/oauth/access_token',
  githubUserUrl: 'https://api.github.com/user',
  githubEmailsUrl: 'https://api.github.com/user/emails',
  githubScope: 'read:user user:email',
  githubUserAgent: 'tuanitz-blog',
};

export const MEDIA_MIGRATION_PREFIX: Record<string, string> = {
  'replay-attack-la-gi': 'replay-reflection-',
};

export const AGENT_OAUTH = {
  accessTtlSec: 3600,
  codeTtlSec: 60,
  refreshTtlDays: 30,
  scopes: { 'saved:read': 'Xem danh sách bài bạn đã lưu' } as Record<string, string>,
  defaultScope: 'saved:read',
  clientNameMax: 100,
  redirectUrisMax: 5,
  redirectUriMax: 2000,
  codeBytes: 32,
  idBytes: 16,
  rateLimit: {
    register: { max: 10, windowMs: HOUR_MS },
    token: { max: 60, windowMs: 60e3 },
    decision: { max: 30, windowMs: 60e3 },
  },
};

export const AGENT_CLAIM = {
  clientId: 'agent-email-claim-0000',
  clientName: 'Agent (email claim)',
  grantType: 'urn:workos:agent-auth:grant-type:claim',
  codeMax: 1_000_000,
  ttlSec: 600,
  intervalSec: 5,
  reclaimWindowMin: 60,
  scope: 'saved:read',
  rateLimit: {
    identityIp: { max: 5, windowMs: HOUR_MS },
    identityEmail: { max: 5, windowMs: HOUR_MS },
    claimUser: { max: 10, windowMs: 10 * 60e3 },
  },
};

export const AD_MAX_PER_POST = 2;
export const AD_SECOND_MIN_WORDS = 1200;
