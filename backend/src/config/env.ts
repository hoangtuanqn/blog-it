import 'dotenv/config';
import path from 'path';

const siteUrl = process.env.SITE_URL || '';

export const env = {
  port: process.env.PORT || 4000,
  siteUrl,
  siteUrlOrDefault: siteUrl || 'http://localhost:3000',
  isSecure: siteUrl.startsWith('https://'),
  corsOrigin: process.env.CORS_ORIGIN || '*',
  mediaDir: process.env.MEDIA_DIR || path.resolve(process.cwd(), '../media'),
  dryRun: Boolean(process.env.DRY_RUN),
  isProduction: process.env.NODE_ENV === 'production',
  // public key served at /<key>.txt; leave empty to skip IndexNow pings
  indexNowKey: process.env.INDEXNOW_KEY || '',
  db: {
    host: process.env.DB_HOST,
    port: Number(process.env.DB_PORT) || 3306,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
  },
  google: {
    clientId: process.env.GOOGLE_CLIENT_ID,
    clientSecret: process.env.GOOGLE_CLIENT_SECRET,
    redirectUri: process.env.GOOGLE_REDIRECT_URI,
  },
  github: {
    clientId: process.env.GITHUB_CLIENT_ID,
    clientSecret: process.env.GITHUB_CLIENT_SECRET,
  },
  mail: {
    resendApiKey: process.env.RESEND_API_KEY,
    from: process.env.MAIL_FROM,
    fromName: process.env.MAIL_FROM_NAME || 'Tuấn IT',
  },
  // tài khoản nhận tiền VIP
  pay: {
    account: process.env.PAY_ACCOUNT || '',
    bank: process.env.PAY_BANK || '',
    holder: process.env.PAY_HOLDER || '',
  },
  // token của webhook đang dùng; để trống thì webhook đó từ chối mọi request
  pay2sToken: process.env.PAY2S_WEBHOOK_TOKEN || '',
  sepaySecret: process.env.SEPAY_WEBHOOK_SECRET || '',
  // mời cà phê dùng chung tài khoản nhận tiền của web; đặt đủ ba biến COFFEE_* để nhận vào tài khoản khác
  coffee: process.env.COFFEE_ACCOUNT
    ? {
        bank: process.env.COFFEE_BANK || '',
        account: process.env.COFFEE_ACCOUNT,
        holder: process.env.COFFEE_HOLDER || '',
      }
    : {
        bank: process.env.PAY_BANK || '',
        account: process.env.PAY_ACCOUNT || '',
        holder: process.env.PAY_HOLDER || '',
      },
  githubToken: process.env.GITHUB_TOKEN,
  anthropicApiKey: process.env.ANTHROPIC_API_KEY,
  geminiApiKey: process.env.GEMINI_API_KEY,
  openaiApiKey: process.env.OPENAI_API_KEY,
  vieneuUrl: process.env.VIENEU_URL,
  elevenApiKey: process.env.ELEVENLABS_API_KEY,
  elevenVoiceId: process.env.ELEVENLABS_VOICE_ID,
  voiceDir: process.env.VOICE_DIR || path.resolve(process.cwd(), '../voice-cache'),
  adminEmails: (process.env.ADMIN_EMAILS || '')
    .toLowerCase()
    .split(',')
    .map((email) => email.trim())
    .filter(Boolean),
  oauthSigningJwk: process.env.OAUTH_SIGNING_JWK,
  commentMax: Number(process.env.COMMENT_MAX) || 1000,
};
