import { ShareLinks } from '@/components/post/ShareLinks';

export function ShareCallout({ url }: { url: string }) {
  return (
    <div className="mt-10 rounded-2xl border border-line bg-card p-6 md:p-8 max-lg:hidden">
      <p className="font-display text-xl font-bold">Thấy hữu ích? Gửi cho đồng đội</p>
      <p className="mt-1 text-sm text-muted">Một lượt chia sẻ giúp bài viết đến đúng người đang cần.</p>
      <div className="mt-4 flex flex-wrap gap-2" role="group" aria-label="Chia sẻ bài viết">
        <ShareLinks url={url} />
      </div>
    </div>
  );
}
