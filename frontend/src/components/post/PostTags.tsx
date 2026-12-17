import Link from 'next/link';

export function PostTags({ tags }: { tags: string[] }) {
  if (tags.length === 0) return null;

  return (
    <div className="mt-10 flex flex-wrap gap-2 text-sm">
      {tags.map((tag) => (
        <Link
          key={tag}
          href={`/tag/${encodeURIComponent(tag)}`}
          className="inline-flex min-h-11 items-center rounded-md border border-line px-3 text-muted transition hover:border-accent hover:text-accent"
        >
          #{tag}
        </Link>
      ))}
    </div>
  );
}
