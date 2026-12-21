import { Skeleton } from './Skeleton';

export function ResultsSkeleton({ thumb = true }: { thumb?: boolean }) {
  return (
    <div className="space-y-4 border-t border-line p-4">
      {[0, 1].map((i) => (
        <div key={i} className="flex gap-4">
          {thumb && <Skeleton className="aspect-video w-32 shrink-0 max-sm:hidden" />}
          <div className="flex-1 space-y-3">
            <Skeleton className="h-5 w-3/4" />
            <Skeleton className="h-4 w-full" />
          </div>
        </div>
      ))}
    </div>
  );
}
