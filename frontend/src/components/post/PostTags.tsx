import Link from 'next/link';

type Props = { tags: string[]; hrefOf?: (tag: string) => string };

export function PostTags({ tags, hrefOf = (tag) => `/tag/${encodeURIComponent(tag)}` }: Props) {
  if (tags.length === 0) return null;

  return (
    <div className="mt-10 flex flex-wrap gap-2 text-sm">
      {tags.map((tag) => (
        <Link
          key={tag}
          href={hrefOf(tag)}
          className="inline-flex min-h-11 items-center rounded-md border border-line px-3 text-muted transition hover:border-accent hover:text-accent"
        >
          #{tag}
        </Link>
      ))}
    </div>
  );
}
