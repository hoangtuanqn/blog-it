import { LegalPage } from '@/components/layout/LegalPage';
import { fmtDate } from '@/lib/format';
import { renderMarkdown } from '@/lib/markdown';
import type { StaticPageData } from '@/lib/types';

/** Trang tĩnh soạn ở /admin/pages: chính sách, điều khoản và các trang tự thêm. */
export function StaticPage({ page, eyebrow }: { page: StaticPageData; eyebrow?: string }) {
  return (
    <LegalPage title={page.title} eyebrow={eyebrow} updated={fmtDate(page.updated_at)}>
      {/* renderMarkdown đã escape HTML thô */}
      <div dangerouslySetInnerHTML={{ __html: renderMarkdown(page.content_md).sections.join('\n') }} />
    </LegalPage>
  );
}
