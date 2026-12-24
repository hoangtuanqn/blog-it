import { getPricing, getTopics, lastFreeDay, LEVELS } from '@/lib/interview';
import { pageMetadata } from '@/lib/seo';
import { MockInterview } from '../_components/MockInterview';

export const metadata = pageMetadata({
  title: 'Phỏng vấn thử bằng giọng nói, AI chấm điểm',
  description:
    'Phỏng vấn thử bằng giọng nói: tự chọn đề, số câu và thời gian, bị hỏi vặn khi trả lời sai, AI chấm từng câu.',
  path: '/phong-van/phong-van-thu',
});

export default async function MockPage() {
  const [topics, { voice, transcribing, grading, freeUntil }] = await Promise.all([getTopics(), getPricing()]);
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
      <MockInterview
        sets={sets}
        levels={LEVELS}
        cloudVoice={voice}
        cloudText={transcribing}
        freeDay={freeUntil ? lastFreeDay(freeUntil) : null}
        freeQuota={grading?.free ?? 0}
      />
    </main>
  );
}
