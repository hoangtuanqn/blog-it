import { getRepo } from '@/lib/api';
import { repoCover } from '../../_components/cover';

export async function GET(_: Request, { params }: { params: Promise<{ slug: string }> }) {
  const repo = await getRepo((await params).slug);
  if (!repo) return new Response('Not found', { status: 404 });
  const [owner, name] = repo.name.split('/');
  const summary = repo.summary ?? repo.description;
  return repoCover({
    slug: repo.slug,
    owner,
    name,
    category: repo.categoryLabel,
    summary: summary.length > 130 ? `${summary.slice(0, summary.lastIndexOf(' ', 130))}…` : summary,
  });
}
