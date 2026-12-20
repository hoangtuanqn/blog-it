import { getRepo } from '@/lib/api';
import { coverSummary, repoCover } from '../../_components/cover';

export async function GET(_: Request, { params }: { params: Promise<{ slug: string }> }) {
  const repo = await getRepo((await params).slug);
  if (!repo) return new Response('Not found', { status: 404 });
  const [owner, name] = repo.name.split('/');
  return repoCover({
    slug: repo.slug,
    owner,
    name,
    category: repo.categoryLabel,
    summary: coverSummary(repo.summary ?? repo.description),
  });
}
