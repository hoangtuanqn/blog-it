/** Gộp danh mục gốc của Skills thành vài nhóm. DB và đường dẫn giữ nguyên, chỉ đổi cách hiện. */
export const SKILL_GROUPS: Record<string, { label: string; categories: string[] }> = {
  'lap-trinh': {
    label: 'Lập trình',
    categories: ['development', 'web-development', 'engineering', 'git', 'pocketbase'],
  },
  ai: { label: 'AI & Agent', categories: ['ai-research', 'ai-maestro', 'aimlapi'] },
  devops: { label: 'DevOps & Cloud', categories: ['railway', 'sentry', 'workflow-automation'] },
  'bao-mat': { label: 'Bảo mật', categories: ['security'] },
  'du-lieu': { label: 'Dữ liệu', categories: ['database', 'data', 'web-data', 'analytics'] },
  'khoa-hoc': { label: 'Khoa học', categories: ['scientific', 'bio-research'] },
  'kinh-doanh': {
    label: 'Kinh doanh',
    categories: [
      'business-marketing',
      'small-business',
      'sales',
      'marketing',
      'finance',
      'legal',
      'human-resources',
      'operations',
      'product-management',
      'customer-support',
      'partner-built',
      'curviate',
      'open-banking-io',
      'sap',
    ],
  },
  'thiet-ke': { label: 'Thiết kế & Media', categories: ['creative-design', 'design', 'video', 'media'] },
  'van-phong': {
    label: 'Văn phòng',
    categories: [
      'productivity',
      'enterprise-communication',
      'enterprise-search',
      'document-processing',
      'pdf-viewer',
      'career',
      'soft-eng-skills',
      'utilities',
      'cowork-plugin-management',
    ],
  },
  'doi-song': { label: 'Đời sống', categories: ['travel', 'sports', 'doordash'] },
};

/** Danh mục đặt theo nguồn chứ không theo chủ đề: đoán nhóm qua tên skill, không khớp thì là Lập trình. */
export const SKILL_NAME_RULES: [group: string, words: RegExp][] = [
  ['bao-mat', /\b(security|secrets?|threat|codeql|vulnerability|pii|gdpr|hardening|owasp)\b/],
  ['ai', /\b(ai|agents?|agentic|llm|mcp|prompts?|copilot|claude|eval|rag|arize|phoenix|foundry|qdrant)\b/],
  ['devops', /\b(azure|aws|devops|deploy|deployment|docker|kubernetes|terraform|cloud|ci|cd|actions|pipelines?)\b/],
  ['du-lieu', /\b(data|database|sql|postgresql|mongodb|snowflake|fabric|datanalysis|semantic)\b|power-bi/],
  ['thiet-ke', /\b(design|diagram|excalidraw|drawio|penpot|ui|ux|image|video|mockups?)\b/],
  ['van-phong', /\b(docs?|documentation|readme|markdown|pdf|meeting|email|blog|writing|interview|resume)\b/],
];

export const SOURCE_CATEGORIES = ['copilot', 'claude-plugins'];
