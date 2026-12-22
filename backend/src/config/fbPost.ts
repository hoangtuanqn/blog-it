export const FB_POST = {
  titleMax: 200,
  groupMax: 150,
  slugPattern: /^[a-z0-9-]{0,191}$/,
  bodyMax: 20000,
  commentMax: 2000,
  modes: ['personal', 'group'],
  statuses: ['draft', 'posted'],
} as const;
