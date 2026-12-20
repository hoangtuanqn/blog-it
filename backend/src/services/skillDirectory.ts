/** Trang skill của getclaudeskills.com dẫn về repo gốc: lấy repo, nhánh và đường dẫn SKILL.md. */
export function parseSkillPage(html: string) {
  const repo = html.match(/"codeRepository":"https:\/\/github\.com\/([\w.-]+\/[\w.-]+?)(?:\.git)?"/)?.[1];
  if (!repo) return null;
  const escaped = repo.replace(/\./g, '\\.');
  const links = [...html.matchAll(new RegExp(`github\\.com/${escaped}/(blob|tree)/([^"<>\\s\\\\?#)]+)`, 'gi'))];
  // ưu tiên link thẳng tới SKILL.md; link blob khác thường là LICENSE
  const found = (
    links.find(([, , path]) => /(^|\/)SKILL\.md$/.test(path)) ?? links.find(([, kind]) => kind === 'tree')
  )?.[2];
  if (!found) return null;
  const [branch, ...parts] = found.split('/');
  if (parts.at(-1) === 'SKILL.md') parts.pop();
  return { repo, branch, dir: decodeURIComponent(parts.join('/')) };
}

const norm = (text: string) => text.toLowerCase().replace(/[^a-z0-9]+/g, '-');

/**
 * Slug nào còn thiếu ứng với thư mục skill này của repo, khỏi phải tải trang của nó. shortcut: tên trơn chỉ nhận khi từ
 * ba chữ trở lên; tên ngắn dễ trùng giữa các repo nên vẫn tải trang.
 */
export function matchSlugs(folder: string, owner: string, missing: Set<string>) {
  const name = norm(folder);
  const own = `${name}-${norm(owner)}`;
  const found = [own, `${own}-2`, `${own}-3`].filter((slug) => missing.has(slug));
  if (!found.length && name.split('-').length >= 3 && missing.has(name)) found.push(name);
  return found;
}
