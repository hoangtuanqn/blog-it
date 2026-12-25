// shortcut: the name and the fb_posts table also hold TikTok/YouTube descriptions; rename if more channels come.
export const FB_POST = {
  titleMax: 200,
  slugPattern: /^[a-z0-9-]{0,191}$/,
  bodyMax: { personal: 20000, tiktok: 2200, youtube: 5000 },
  youtubeTitleMax: 100,
  // TikTok: 5 is what the app enforces (press reports, not in its docs). YouTube ignores all hashtags past 60.
  hashtagMax: { personal: Infinity, tiktok: 5, youtube: 60 },
  commentMax: 2000,
  brandHashtags: ['#tuanitz', '#mstsoftware'],
  modes: ['personal', 'tiktok', 'youtube'],
} as const;
