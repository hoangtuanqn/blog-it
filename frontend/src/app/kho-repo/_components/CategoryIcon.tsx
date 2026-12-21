const PATHS: Record<string, string> = {
  '': 'M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z',
  agent: 'M12 8V4M5 8h14v11H5zM2 13h3M19 13h3M9 13v1M15 13v1',
  coding: 'M8 8l-4 4 4 4M16 8l4 4-4 4M13 5l-2 14',
  skills: 'M12 3l2 6 6 2-6 2-2 6-2-6-6-2 6-2zM19 17v4M17 19h4',
  memory: 'M7 7h10v10H7zM10 3v4M14 3v4M10 17v4M14 17v4M3 10h4M3 14h4M17 10h4M17 14h4',
  platform: 'M12 3l9 5-9 5-9-5zM3 13l9 5 9-5',
  llm: 'M6 3v18M18 3v18M6 7h12M6 12h12M6 17h12',
  genmedia: 'M4 5h16v14H4zM4 16l5-5 4 4 3-3 4 4M15 9h.01',
  genvideo: 'M4 6h12v12H4zM16 10l5-3v10l-5-3',
  doc: 'M6 3h8l4 4v14H6zM14 3v4h4M9 12h6M9 16h6',
  learnai: 'M2 9l10-5 10 5-10 5zM6 11v5c3 3 9 3 12 0v-5',
  scrape: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18',
  api: 'M9 3v5M15 3v5M6 8h12v3a6 6 0 0 1-12 0zM12 17v4',
  lang: 'M8 4c-4 0 0 8-4 8 4 0 0 8 4 8M16 4c4 0 0 8 4 8-4 0 0 8-4 8',
  backend: 'M4 4h16v6H4zM4 14h16v6H4zM8 7h.01M8 17h.01',
  frontend: 'M3 4h18v16H3zM3 9h18M6 6.5h.01M9 6.5h.01',
  ui: 'M4 4h16v16H4zM4 10h16M10 10v10',
  viz: 'M12 3l8 4.5v9L12 21l-8-4.5v-9zM4 7.5l8 4.5 8-4.5M12 12v9',
  tools: 'M3 5h18v14H3zM7 9l3 3-3 3M13 15h4',
  appdev: 'M8 3h8v18H8zM11 18h2',
  devops: 'M3 8l9-5 9 5v8l-9 5-9-5zM3 8l9 5 9-5M12 13v8',
  monitor: 'M3 12h4l3-8 4 16 3-8h4',
  selfhost: 'M3 11l9-8 9 8M5 10v11h14V10M10 21v-6h4v6',
  sec: 'M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6zM9 12l2 2 4-4',
  fin: 'M4 20V10M10 20V4M16 20v-7M22 20H2',
  office: 'M5 3h14v18H5zM9 8h6M9 12h6M9 16h3',
  marketing: 'M3 10v4h4l10 5V5L7 10zM20 9v6',
  biz: 'M3 8h18v12H3zM9 8V4h6v4M3 13h18',
  sys: 'M4 6h16M4 12h16M4 18h16M8 4v4M16 10v4M10 16v4',
  media: 'M12 3v12M7 10l5 5 5-5M5 21h14',
  course: 'M12 6c-3-2-6-2-9-1v14c3-1 6-1 9 1 3-2 6-2 9-1V5c-3-1-6-1-9 1zM12 6v14',
  interview: 'M4 4h16v12H9l-5 4zM9 9h6M9 12h4',
  awesome: 'M12 3l2.8 5.7 6.2.9-4.5 4.4 1 6.2L12 17.3l-5.5 2.9 1-6.2L3 9.6l6.2-.9z',
  practice: 'M9 11l3 3 8-8M20 12v8H4V4h11',
  other: 'M5 12h.01M12 12h.01M19 12h.01',
};

// các loại trong trang Skills dùng lại nét vẽ có sẵn
Object.assign(PATHS, {
  agents: PATHS.agent,
  commands: PATHS.tools,
  mcps: PATHS.api,
  plugins: PATHS.platform,
  hooks: PATHS.monitor,
  settings: PATHS.sys,
  loops: PATHS.lang,
  mods: PATHS.ui,
  sandbox: PATHS.viz,
  templates: PATHS.doc,
  // nhóm danh mục của Skills, khóa theo config/skillGroups ở backend
  'lap-trinh': PATHS.coding,
  ai: PATHS.llm,
  'bao-mat': PATHS.sec,
  'du-lieu': PATHS.viz,
  'khoa-hoc': PATHS.learnai,
  'kinh-doanh': PATHS.biz,
  'thiet-ke': PATHS.genmedia,
  'van-phong': PATHS.office,
  'doi-song': PATHS.selfhost,
});

export function CategoryIcon({ name }: { name: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="size-4 shrink-0"
    >
      <path d={PATHS[name] ?? PATHS.other} />
    </svg>
  );
}
