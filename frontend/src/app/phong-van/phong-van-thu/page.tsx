import { getTopics, LEVELS } from '@/lib/interview';
import { pageMetadata } from '@/lib/seo';
import { MockInterview } from '../_components/MockInterview';
import { Crumbs } from '../_components/ui';

export const metadata = pageMetadata({
  title: 'Phỏng vấn thử bằng giọng nói, AI chấm điểm',
  description: 'Trả lời 8 câu hỏi phỏng vấn bằng miệng, có đồng hồ đếm ngược, AI chấm từng câu và tổng kết điểm yếu.',
  path: '/phong-van/phong-van-thu',
});

export default async function MockPage() {
  const topics = await getTopics();
  const sets = topics.flatMap((topic) =>
    topic.sets.map((set) => ({ topic: topic.slug, set: set.slug, name: set.name })),
  );
  return (
    <main id="main" className="mx-auto max-w-4xl px-4 pb-24">
      <Crumbs items={[{ name: 'Luyện phỏng vấn', href: '/phong-van' }, { name: 'Phỏng vấn thử' }]} />
      <div className="mt-4">
        <MockInterview sets={sets} levels={LEVELS} />
      </div>
    </main>
  );
}
