import type { Metadata } from 'next';
import Link from 'next/link';
import { getReview } from '@/lib/interview';
import { Mascot } from '../_components/Mascot';
import { QuestionList } from '../_components/QuestionList';
import { Crumbs } from '../_components/ui';

export const metadata: Metadata = { title: 'Ôn hôm nay', robots: { index: false } };

export default async function ReviewPage() {
  const due = await getReview();
  const rows = due.map((card, i) => ({ ...card, href: `/phong-van/${card.path}`, position: i + 1 }));
  return (
    <main id="main" className="mx-auto max-w-3xl px-4 pb-24">
      <Crumbs items={[{ name: 'Luyện phỏng vấn', href: '/phong-van' }, { name: 'Ôn hôm nay' }]} />
      <div className="mt-6 flex items-center gap-4">
        <Mascot mood={rows.length ? 'idle' : 'happy'} className="h-28 w-28 shrink-0" />
        <div>
          <h1 className="font-display text-3xl font-extrabold tracking-tight">Ôn hôm nay</h1>
          <p className="mt-1 text-muted">
            {rows.length
              ? `${rows.length} câu đến hạn. Sếp Mướp nhớ hết, đừng hòng trốn.`
              : 'Hôm nay không có câu nào đến hạn. Luyện câu mới đi.'}
          </p>
        </div>
      </div>
      <Link
        href={rows[0]?.href ?? '/phong-van'}
        className="mt-6 flex min-h-12 items-center justify-center rounded-full bg-accent px-8 font-semibold text-onacc hover:opacity-90"
      >
        {rows.length ? 'Bắt đầu ôn' : 'Chọn đề luyện'}
      </Link>
      <div className="mt-6">
        <QuestionList rows={rows} />
      </div>
    </main>
  );
}
