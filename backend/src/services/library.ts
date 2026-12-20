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

const BINARY = /\.(png|jpe?g|gif|webp|ico|pdf|zip|gz|tar|ttf|otf|woff2?|mp[34]|wasm|bin|exe|pyc|docx|xlsx|pptx)$/i;

/** File chữ nằm cùng thư mục với file nội dung; loại chỉ có một file thì không có danh sách. */
export function folderFiles(type: string, slug: string, main: string, tree: Iterable<string>): string[] {
  const folder = `cli-tool/components/${type}/${slug}/`;
  if (!main.startsWith(folder)) return [];
  return [...tree]
    .filter((file) => file.startsWith(folder) && !BINARY.test(file))
    .map((file) => file.slice(folder.length));
}
