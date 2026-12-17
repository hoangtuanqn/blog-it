import { getPricing, getTopics, LEVELS } from '@/lib/interview';
import { pageMetadata } from '@/lib/seo';
import { MockInterview } from '../_components/MockInterview';

export const metadata = pageMetadata({
  title: 'Phỏng vấn thử bằng giọng nói, AI chấm điểm',
  description: 'Trả lời 8 câu hỏi phỏng vấn bằng miệng, có đồng hồ đếm ngược, AI chấm từng câu và tổng kết điểm yếu.',
  path: '/phong-van/phong-van-thu',
});

export default async function MockPage() {
  const [topics, { voice, transcribing }] = await Promise.all([getTopics(), getPricing()]);
  // đề nhiều câu đứng đầu để mặc định có đủ 8 câu
  const sets = topics
    .flatMap((topic) =>
      topic.sets.map((set) => ({
        topic: topic.slug,
        set: set.slug,
        name: set.name,
        group: topic.name,
        total: set.total,
      })),
    )
    .sort((a, b) => b.total - a.total);
  return (
    <main id="main" className="stage min-h-dvh max-lg:-mb-[calc(3.5rem+env(safe-area-inset-bottom))]">
      <MockInterview sets={sets} levels={LEVELS} cloudVoice={voice} cloudText={transcribing} />
    </main>
  );
}
