/** Khối xám nhấp nháy giữ chỗ lúc đang tải (tắt nhấp nháy khi người dùng chọn giảm chuyển động). */
export function Skeleton({ className = "" }: { className?: string }) {
  return <div aria-hidden="true" className={`animate-pulse motion-reduce:animate-none rounded-lg bg-line/60 ${className}`} />;
}

export function CardsSkeleton({ n = 6 }: { n?: number }) {
  return (
    <div role="status" aria-label="Đang tải" className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: n }, (_, i) => (
        <div key={i} className="space-y-3">
          <Skeleton className="aspect-[16/9] w-full" />
          <Skeleton className="h-5 w-3/4" />
          <Skeleton className="h-4 w-full" />
        </div>
      ))}
    </div>
  );
}

export function LinesSkeleton({ n = 3 }: { n?: number }) {
  return (
    <div role="status" aria-label="Đang tải" className="space-y-3">
      {Array.from({ length: n }, (_, i) => <Skeleton key={i} className={`h-5 ${i % 2 ? "w-2/3" : "w-full"}`} />)}
    </div>
  );
}
