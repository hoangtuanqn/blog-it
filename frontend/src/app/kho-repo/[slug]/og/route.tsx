import { getRepo } from '@/lib/api';
import { repoCover } from '../../_components/cover';

// ảnh đại diện lỗi thì dùng chữ cái đầu, không để hỏng cả ảnh bìa
async function avatar(owner: string) {
  try {
    const res = await fetch(`https://github.com/${owner}.png?size=200`, {
      next: { revalidate: 86400 },
      signal: AbortSignal.timeout(5000),
    });
    const type = res.headers.get('content-type') ?? '';
    if (!res.ok || !/image\/(png|jpeg|gif)/.test(type)) return '';
    return `data:${type};base64,${Buffer.from(await res.arrayBuffer()).toString('base64')}`;
  } catch {
    return '';
  }
}

export async function GET(_: Request, { params }: { params: Promise<{ slug: string }> }) {
  const repo = await getRepo((await params).slug);
  if (!repo) return new Response('Not found', { status: 404 });
  const [owner, name] = repo.name.split('/');
  const summary = repo.summary ?? repo.description;
  return repoCover({
    owner,
    name,
    category: repo.categoryLabel,
    summary: summary.length > 130 ? `${summary.slice(0, summary.lastIndexOf(' ', 130))}…` : summary,
    avatar: await avatar(owner),
  });
}
