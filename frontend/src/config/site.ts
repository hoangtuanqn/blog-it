export const SITE_NAME = 'Tuấn IT';
export const SITE_TITLE = 'Tuấn IT – Blog của người làm kỹ thuật';
export const SITE_DESC =
  'Blog chia sẻ kiến thức lập trình, kiến trúc hệ thống, DevOps và kinh nghiệm làm nghề của Tuấn IT.';
export const SITE_DOMAIN = 'tuanitz.com';
export const SITE_LOCALE = 'vi_VN';
export const SITE_LANG = 'vi';

export const FEED_DESC =
  'Ghi chép của một Software Engineer về backend, kiến trúc hệ thống, DevOps và chuyện làm nghề.';
export const LLMS_NOTE = 'Nội dung viết bằng tiếng Việt, có dẫn nguồn.';

export const GTM_ID = 'GTM-N3QN4WLG';

export const DMCA_ID = '89f6dc7a-cd7c-4ad5-b565-4263d6961568';
export const MOIT_URL = 'https://online.gov.vn/nen-tang/38eda311-8d7f-4ec6-9164-d4ac99fc368f';

export const AUTHOR = {
  name: 'Hoàng Tuấn',
  jobTitle: 'Software Engineer',
  org: 'MST Software',
  bio: 'Software Engineer, Founder MST Software. Sinh viên năm 3 Đại học FPT, tốt nghiệp loại xuất sắc FPT Aptech (2024–2026). Ghi lại những gì học được khi làm thật: backend, kiến trúc hệ thống, DevOps và chuyện làm nghề.',
} as const;

export const SOCIAL = {
  github: 'https://github.com/hoangtuanqn',
  linkedin: '',
  facebook: '',
} as const;

export const IMAGES = {
  logo: '/logo-tuanitz.png',
  logoDark: '/logo-tuanitz-dark.png',
  avatar: '/avatar-light.webp',
  avatarDark: '/avatar-dark.webp',
  avatarSm: '/avatar-light-sm.webp',
  avatarDarkSm: '/avatar-dark-sm.webp',
  loginArt: '/assets/login-art.webp',
  moitBadge: '/assets/bo-cong-thuong.png',
} as const;

export const DEFAULT_OG = { url: '/assets/og-default-v2.png', width: 1280, height: 720, alt: SITE_NAME };
export const OG_SIZE = { width: 1280, height: 720 } as const;
export const RSS_TYPES = { 'application/rss+xml': [{ url: '/feed.xml', title: SITE_NAME }] };
