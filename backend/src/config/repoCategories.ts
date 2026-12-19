export const REPO_PAGE_SIZE = 30;

export const REPO_REFRESH_MS = 5 * 60 * 60 * 1000;

export const REPO_GROUPS: Record<string, Record<string, string>> = {
  AI: {
    agent: 'AI Agent & MCP',
    coding: 'Trợ lý lập trình AI',
    skills: 'Skill & prompt cho AI',
    memory: 'Bộ nhớ & ngữ cảnh AI',
    platform: 'Nền tảng AI & RAG',
    llm: 'Mô hình AI & huấn luyện',
    genmedia: 'AI ảnh & giọng nói',
    genvideo: 'Dựng video & slide',
    doc: 'OCR & computer vision',
    learnai: 'Học AI & ML',
  },
  'Dữ liệu & web': {
    scrape: 'Cào dữ liệu & automation',
    api: 'API & dịch vụ dữ liệu',
  },
  'Lập trình': {
    lang: 'Ngôn ngữ & runtime',
    backend: 'Backend',
    frontend: 'Frontend',
    ui: 'Giao diện & CSS',
    viz: 'Đồ họa, 3D, sơ đồ',
    tools: 'Editor & terminal',
    appdev: 'App đa nền tảng & game',
  },
  'Hạ tầng & bảo mật': {
    devops: 'Container & DevOps',
    monitor: 'Giám sát, DB & phân tích',
    selfhost: 'Tự host & nhà thông minh',
    sec: 'Bảo mật',
    fin: 'Tài chính & crypto',
  },
  'Ứng dụng': {
    office: 'Năng suất & ghi chú',
    marketing: 'Marketing',
    biz: 'Kế toán & doanh nghiệp',
    sys: 'Windows & hệ thống',
    media: 'Tải & phát video, nhạc',
  },
  'Học tập': {
    course: 'Sách, khóa học, lộ trình',
    interview: 'Thuật toán & phỏng vấn',
    awesome: 'Danh sách tổng hợp',
    practice: 'Quy chuẩn & thực hành tốt',
    other: 'Khác',
  },
};
