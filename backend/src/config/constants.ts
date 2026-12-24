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
  contact: { max: 5, windowMs: HOUR_MS },
  adClick: { max: 3, windowMs: HOUR_MS },
  coffee: { max: 30, windowMs: HOUR_MS },
};

export const CONTACT_MESSAGE_MAX = 3000;

export const PASSWORD_MIN = 8;
export const PASSWORD_MAX = 200;
export const EMAIL_MAX = 255;
export const NAME_MAX = 60;
export const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
export const SCRYPT_KEY_LEN = 64;
export const SCRYPT_SALT_BYTES = 16;

export const COMMENTS_PER_MINUTE = 5;
export const REPORT_REASON_MAX = 255;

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

export const ADMIN_LIST_LIMIT = 200;
export const ADMIN_PAGE_SIZE = 20;
export const SEARCH_MAX = 100;
export const TITLE_MAX = 255;
export const CATEGORY_MAX = 100;
export const WORDS_PER_MINUTE = 220;
export const UPLOAD_LIMIT = '5mb';
export const POST_BODY_LIMIT = '1mb';
// trùng tên thư mục route ở frontend/src/app: bài mang slug này sẽ không bao giờ mở được
export const LEGAL_PAGE_SLUGS = [
  'chinh-sach-bao-mat',
  'dieu-khoan',
  'chinh-sach-gia',
  'chinh-sach-thanh-toan',
  'giai-quyet-khieu-nai',
  'dieu-kien-cung-cap-dich-vu',
  'hoan-tien-va-cham-dut-dich-vu',
  'ho-tro',
];
export const RESERVED_SLUGS =
  'about admin agent api assets category chinh-sach-bao-mat chinh-sach-gia chinh-sach-thanh-toan giai-quyet-khieu-nai dieu-kien-cung-cap-dich-vu hoan-tien-va-cham-dut-dich-vu ho-tro dang-nhap danh-cho-ban dat-lai-mat-khau dieu-khoan md media mcp oauth phong-van quen-mat-khau saved series tag tai-khoan thong-bao topics xac-minh'.split(
    ' ',
  );

export const INTERVIEW = {
  levels: ['Fresher', 'Junior', 'Mid', 'Senior'],
  freeRatio: 0.2,
  // khách được mở trọn chừng này câu khóa mỗi ngày
  meterPerDay: 3,
  meterCookie: 'pv_meter',
  // chặn cào: số lần trả trọn câu khóa cho một IP
  meterIpLimit: { max: 60, windowMs: HOUR_MS },
  teaserRatio: 0.1,
  teaserMin: 120,
  teaserMax: 400,
  pageSize: 30,
  // thanh bên chỉ kê vài câu quanh câu đang xem: kê cả đề thì Google coi trang này cũng nói về các câu khác
  nearbyRadius: 5,
  relatedSize: 5,
  relatedPosts: 3,
  // phỏng vấn thử mở cho mọi người đã đăng nhập đến trước mốc này (hết ngày 01/02/2027 giờ Việt Nam)
  freeMockUntil: new Date('2027-02-02T00:00:00+07:00'),
  plans: [
    { id: 'm3', months: 3, price: 199_000 },
    { id: 'm8', months: 8, price: 349_000 },
  ],
};

export const PAYMENT = {
  // mã đơn nằm trong nội dung chuyển khoản; mẫu trên SePay phải khớp tiền tố và độ dài này
  codePrefix: 'PV',
  codeDigits: 8,
  // hạn hiển thị cho người mua, trong hạn thì dùng lại đơn đang chờ; tiền về trễ vẫn được kích hoạt
  payMinutes: 30,
  qrUrl: 'https://vietqr.app/img',
};

export const COFFEE = {
  qrUrl: 'https://img.vietqr.io/image',
  template: 'compact2',
  // mã trong nội dung chuyển khoản để biết ai vừa mời; tiền tố phải khác mã đơn VIP
  codePrefix: 'CF',
  codeDigits: 8,
  nameMax: 60,
  messageMax: 200,
};

export const GRADING = {
  model: 'claude-haiku-5-5',
  // phần suy nghĩ của model cũng tính vào đây
  maxTokens: 4000,
  timeoutMs: 60_000,
  answerMin: 20,
  answerMax: 4000,
  vipMonthly: 150,
  // hạn mức của tài khoản thường trong đợt miễn phí: mỗi lượt là tiền API
  freeMonthly: 40,
  passScore: 8,
  mockSize: 8,
  ipLimit: { max: 40, windowMs: HOUR_MS },
};

// trò chuyện trong buổi phỏng vấn thử
export const TALK = {
  maxTurns: 2,
  maxChars: 4000,
  maxTokens: 2000,
  timeoutMs: 20_000,
  userLimit: { max: 80, windowMs: HOUR_MS },
};

// giọng người phỏng vấn: bản Flash-Lite nhanh, rẻ; bản Flash hay hơn nhưng gói miễn phí chỉ cho 10 lần một ngày
export const VOICE = {
  url: 'https://generativelanguage.googleapis.com/v1beta/interactions',
  questionModel: 'gemini-3.8-flash-lite-tts',
  replyModel: 'gemini-3.8-flash-lite-tts',
  name: 'Charon',
  // web phát ở SPEECH_RATE 1.1, nên đọc 0.9 để nghe ra gần tốc độ gốc
  eleven: { url: 'https://api.elevenlabs.io/v1/text-to-speech', model: 'eleven_flash_v2_5', speed: 0.9 },
  // giọng khi dùng app VieNeu; 1 là tốc độ gốc
  local: { name: 'Quốc Tuấn', speed: 0.9 },
  style: 'Trưởng nhóm kỹ thuật người Việt đang phỏng vấn: giọng nam trầm, rõ, to, tự tin, nói tự nhiên như trò chuyện',
  // lời chào đầu buổi (và câu nghe thử); phải khớp INTRO ở frontend
  intro:
    'Chào bạn. Mình là Tech Lead, người sẽ làm khó bạn hôm nay. Mình hỏi, bạn trả lời thành tiếng, nói xong cứ dừng lại là mình nghe hiểu. Bí quá thì mình cười một chút thôi, đừng giận nhé. Bắt đầu nào.',
  timeoutMs: 30_000,
  userLimit: { max: 120, windowMs: HOUR_MS },
  // chép lời file ghi âm; 2 phút ở 32 kbps chưa tới 500 KB
  transcribe: { url: 'https://api.elevenlabs.io/v1/speech-to-text', model: 'scribe_v2', maxBytes: '2mb' },
};

// đánh giá và báo lỗi buổi phỏng vấn thử
export const FEEDBACK = {
  reasons: ['voice', 'transcript', 'grading', 'question', 'other'],
  statuses: ['new', 'processing', 'resolved', 'dismissed'],
  messageMax: 1000,
  labelMax: 160,
  userLimit: { max: 30, windowMs: HOUR_MS },
};
