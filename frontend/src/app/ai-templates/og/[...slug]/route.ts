import { coverSummary, repoCover } from '@/app/kho-repo/_components/cover';
import { getLibraryItem } from '@/lib/api';

const ICONS: Record<string, string[]> = {
  skills: ['M50 12l11 24 27 3-20 18 6 27-24-14-24 14 6-27-20-18 27-3z'],
  agents: ['M22 34h56v46H22z', 'M50 34V18', 'M50 12v1', 'M37 52v4', 'M63 52v4', 'M38 68h24'],
  commands: ['M12 18h76v64H12z', 'M26 38l14 12-14 12', 'M50 66h22'],
  mcps: ['M36 14v20', 'M64 14v20', 'M26 34h48v14a24 24 0 0 1-48 0z', 'M50 72v16'],
  plugins: ['M20 30h20a10 10 0 1 1 20 0h20v20a10 10 0 1 1 0 20v14H20z'],
  hooks: ['M58 12v50a20 20 0 1 1-40 0V50l12 10', 'M46 12h24'],
  settings: ['M14 28h72', 'M14 50h72', 'M14 72h72', 'M34 20v16', 'M66 42v16', 'M44 64v16'],
  loops: ['M22 52a28 28 0 0 1 50-18', 'M74 14v22H52', 'M78 50a28 28 0 0 1-50 18', 'M26 88V66h22'],
  mods: ['M16 16h30v30H16z', 'M54 16h30v30H54z', 'M16 54h30v30H16z', 'M69 56v28', 'M55 70h28'],
  sandbox: ['M50 10l36 18v44L50 90 14 72V28z', 'M14 28l36 18 36-18', 'M50 46v44'],
  templates: ['M22 12h40l18 18v58H22z', 'M62 12v18h18', 'M34 50h32', 'M34 66h24'],
};

export async function GET(_: Request, { params }: { params: Promise<{ slug: string[] }> }) {
  // cùng cách tách loại với trang chi tiết: không có tên loại ở đầu thì là skill
  const parts = (await params).slug.map(decodeURIComponent);
  const type = parts[0] !== 'skills' && parts[0] in ICONS ? parts.shift()! : 'skills';
  const item = await getLibraryItem(type, parts.join('/'));
  if (!item) return new Response('Not found', { status: 404 });
  return repoCover({
    slug: `ai-${type}-${item.slug.replaceAll('/', '-')}`,
    owner: item.typeLabel,
    name: item.name,
    category: item.categoryLabel,
    summary: coverSummary(item.description),
    icon: ICONS[type] ?? ICONS.templates,
  });
}
