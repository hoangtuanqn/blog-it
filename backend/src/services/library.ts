import { SKILL_GROUPS, SKILL_NAME_RULES, SOURCE_CATEGORIES } from '~/config/skillGroups';
/** Thứ tự và tên các loại như thư viện nguồn. */
export const LIBRARY_TYPES: Record<string, { label: string; flag: string }> = {
  skills: { label: 'Skills', flag: 'skill' },
  agents: { label: 'Agents', flag: 'agent' },
  commands: { label: 'Commands', flag: 'command' },
  mcps: { label: 'MCPs', flag: 'mcp' },
  plugins: { label: 'Plugins', flag: 'plugin' },
  hooks: { label: 'Hooks', flag: 'hook' },
  settings: { label: 'Settings', flag: 'setting' },
  loops: { label: 'Loops', flag: 'loop' },
  mods: { label: 'Mods', flag: 'mod' },
  sandbox: { label: 'Sandbox', flag: '' },
  templates: { label: 'Templates', flag: 'template' },
};

const ACRONYMS: Record<string, string> = { ai: 'AI', mcp: 'MCP', api: 'API', ui: 'UI', sap: 'SAP', ocr: 'OCR' };

export const label = (key: string) =>
  SKILL_GROUPS[key]?.label ??
  key
    .split('-')
    .map((word) => ACRONYMS[word] ?? word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');

// sandbox có nhiều file cùng tên khác đuôi nên giữ nguyên
export const slugOf = (type: string, path: string) => (type === 'sandbox' ? path : path.replace(/\.(md|json)$/, ''));

export function installCommand(type: string, slug: string, given?: string) {
  if (given) return given;
  const flag = LIBRARY_TYPES[type]?.flag;
  return flag ? `npx claude-code-templates@latest --${flag} ${slug} --yes` : '';
}

/** File trong kho dùng làm nội dung hiển thị; templates là cả thư mục nên không có. */
export function contentFiles(type: string, path: string, tree: Set<string>): string | undefined {
  const base = `cli-tool/components/${type}/${path}`;
  return [base, `${base}/SKILL.md`, `${base}/README.md`, `${base}/.claude-plugin/plugin.json`].find((file) =>
    tree.has(file),
  );
}

export const BINARY =
  /\.(png|jpe?g|gif|webp|ico|pdf|zip|gz|tar|ttf|otf|woff2?|mp[34]|wasm|bin|exe|pyc|docx|xlsx|pptx)$/i;

/** File chữ nằm cùng thư mục với file nội dung; loại chỉ có một file thì không có danh sách. */
export function folderFiles(type: string, slug: string, main: string, tree: Iterable<string>): string[] {
  const folder = `cli-tool/components/${type}/${slug}/`;
  if (!main.startsWith(folder)) return [];
  return [...tree]
    .filter((file) => file.startsWith(folder) && !BINARY.test(file))
    .map((file) => file.slice(folder.length));
}

/** Đọc `name`, `description` trong frontmatter của SKILL.md: một dòng, trong ngoặc kép hoặc khối `|`, `>`. */
export function frontmatter(markdown: string) {
  const block = markdown.match(/^---\n([\s\S]*?)\n---/)?.[1] ?? '';
  const field = (key: string) => {
    // dòng thụt đầu là phần viết tiếp của khóa đó
    const found = block.match(new RegExp(`^${key}:(.*(?:\\n(?:[ \\t].*)?)*)`, 'm'))?.[1] ?? '';
    const text = found
      .replace(/^\s*[|>][+-]?/, '')
      .replace(/\s+/g, ' ')
      .trim();
    return text.replace(/^(["'])(.*)\1$/, '$2').replace(/\\"/g, '"');
  };
  return { name: field('name'), description: field('description') };
}

/** Giấy phép cấm chép lại: chỉ được dẫn link. */
export const isRestricted = (license: string) =>
  /all rights reserved|proprietary/i.test(license) &&
  !/Apache License|Permission is hereby granted|Redistribution and use/.test(license);

/** Nhóm hiển thị của một skill; danh mục lạ (nguồn mới thêm) thì giữ nguyên để không bị mất. */
export function skillGroup(category: string, name = '') {
  if (SOURCE_CATEGORIES.includes(category)) {
    const words = name.toLowerCase().replace(/_/g, '-');
    return SKILL_NAME_RULES.find(([, rule]) => rule.test(words))?.[0] ?? 'lap-trinh';
  }
  const found = Object.entries(SKILL_GROUPS).find(([, group]) => group.categories.includes(category));
  return found?.[0] ?? category;
}
