import type { Metadata } from 'next';
import Link from 'next/link';
import { CategoryMenu } from '@/app/kho-repo/_components/CategoryMenu';
import { RepoToolbar } from '@/app/kho-repo/_components/RepoToolbar';
import { CopyLinkButton } from '@/components/post/CopyLinkButton';
import { getLibrary } from '@/lib/api';
import { pageMetadata } from '@/lib/seo';
import { number } from './_components/ItemCard';
import { LibraryGrid } from './_components/LibraryGrid';

export const metadata: Metadata = pageMetadata({
  title: 'Skill, agent, command và MCP cho Claude Code',
  description: 'Thư viện skill, agent, command, MCP, hook cho Claude Code: tìm theo danh mục, chép lệnh cài.',
  path: '/ai-templates',
});

type Params = { type?: string; q?: string; category?: string; sort?: string };

function href(params: Params) {
  const qs = new URLSearchParams(Object.entries(params).filter(([, v]) => v) as [string, string][]).toString();
  return qs ? `/ai-templates?${qs}` : '/ai-templates';
}

// mỗi loại là một thứ khác nhau: nói cho người mới biết nó giúp được gì
const TYPE_HINTS: Record<string, string> = {
  skills: 'Skill là bản hướng dẫn để Claude làm tốt một loại việc, ví dụ thiết kế giao diện hay review code.',
  agents: 'Agent là một “trợ lý chuyên môn” Claude có thể giao việc, ví dụ chuyên bảo mật hay chuyên database.',
  commands: 'Command là lệnh gõ tắt bắt đầu bằng dấu / để khỏi viết lại yêu cầu dài, ví dụ sinh file test.',
  mcps: 'MCP nối Claude với công cụ và dữ liệu bên ngoài, ví dụ GitHub, database hay trình duyệt.',
  plugins: 'Plugin là một bộ gồm nhiều skill, agent và command, cài một lần là có đủ.',
  hooks: 'Hook là việc tự chạy khi có sự kiện, ví dụ báo lên màn hình khi Claude làm xong.',
  settings: 'Setting chỉnh cách Claude Code hoạt động, ví dụ thanh trạng thái theo dõi ngữ cảnh và chi phí.',
  loops: 'Loop là việc Claude lặp lại định kỳ tới khi đạt điều kiện, ví dụ giữ tài liệu khớp với code.',
  mods: 'Mod thêm thành phần vào giao diện Claude Code, ví dụ đồng hồ đo cache ngay trên ô nhập.',
  sandbox: 'Sandbox cho Claude viết và chạy code ở môi trường tách riêng, không đụng thẳng vào máy bạn.',
  templates: 'Template là cấu hình khởi đầu cho một loại dự án, ví dụ ứng dụng Angular.',
};

export default async function SkillsPage({ searchParams }: { searchParams: Promise<Params> }) {
  const { type = '', q = '', category = '', sort = '' } = await searchParams;
  const data = await getLibrary({ type, q, category, sort });
  const current = data.types.find((item) => item.key === data.type);
  const selected = data.categories.find((item) => item.key === category);
  const sorts = [
    ['', q ? 'Liên quan nhất' : 'Phổ biến'],
    ...(q ? [['popular', 'Phổ biến']] : []),
    ['trending', 'Đang thịnh hành'],
    ['name', 'Tên A–Z'],
  ];
  const total = data.types.reduce((sum, item) => sum + item.count, 0);

  const menu = (
    <div className="space-y-4">
      <div>
        <h3 className="px-3 pb-1 font-display text-[13px] font-bold">Thư viện</h3>
        <CategoryMenu categories={data.types} current={data.type} path="/ai-templates" param="type" label="Loại" />
      </div>
      {data.categories.length > 0 && (
        <div>
          <h3 className="px-3 pb-1 font-display text-[13px] font-bold">Danh mục</h3>
          <CategoryMenu
            categories={data.categories}
            all={data.all}
            current={category}
            query={{ type, q, sort }}
            path="/ai-templates"
            label="Danh mục"
          />
        </div>
      )}
    </div>
  );

  return (
    <main id="main" className="pb-20">
      <header className="bg-stage text-white">
        <div className="max-w-7xl mx-auto px-4 py-5 lg:py-8">
          <h1 className="font-display text-2xl md:text-4xl font-extrabold tracking-tight text-balance">
            Skill, agent và công cụ cho Claude Code
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-white/90">
            Claude Code là trợ lý lập trình AI chạy trong terminal. Ở đây là những “đồ cài thêm” giúp nó làm đúng việc
            bạn cần mà không phải dặn lại từ đầu: chọn một mục, chép lệnh, dán vào terminal trong thư mục dự án.
          </p>
          <p className="mt-1.5 text-[13px] text-white/85">
            <strong className="text-sun tabular-nums">{number.format(total)}</strong> mục mã nguồn mở, miễn phí.
          </p>
          <div className="mt-3 flex items-center gap-3 text-[13px] text-white/85">
            <span>Chia sẻ thư viện này</span>
            <CopyLinkButton />
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto grid items-start gap-x-6 px-4 pt-2 lg:pt-6 lg:grid-cols-[16rem_minmax(0,1fr)]">
        <aside className="hidden lg:block lg:sticky lg:top-16 lg:max-h-[calc(100vh-5rem)] lg:overflow-y-auto lg:pr-2">
          {menu}
        </aside>
        <section aria-label="Danh sách" className="min-w-0">
          <RepoToolbar
            q={q}
            category={category}
            sort={sort}
            path="/ai-templates"
            label={`Tìm trong ${current?.label ?? 'thư viện'}`}
            sorts={sorts}
            extra={{ type }}
          />
          <details key={`${type}|${category}`} className="mb-2 rounded-xl border border-line lg:hidden">
            <summary className="flex min-h-11 cursor-pointer items-center px-3 text-sm font-semibold">
              {current?.label}: {selected?.label ?? 'Tất cả'}
            </summary>
            <div className="max-h-[60vh] overflow-y-auto border-t border-line p-2">{menu}</div>
          </details>
          <p className="mb-2 text-sm leading-relaxed">{TYPE_HINTS[data.type]}</p>
          <p className="mb-3 text-[13px] text-muted">
            {number.format(data.total)} {current?.label}
            {selected && ` trong ${selected.label}`}
            {q && ` khớp “${q}”`}
          </p>
          {data.items.length === 0 ? (
            <p className="rounded-2xl border border-line p-8 text-center text-muted">
              Không có mục nào khớp.{' '}
              <Link href={href({ type })} className="text-accent underline">
                Xem tất cả
              </Link>
            </p>
          ) : (
            <LibraryGrid key={`${type}|${q}|${category}|${sort}`} filters={{ type, q, category, sort }} first={data} />
          )}
        </section>
      </div>
    </main>
  );
}
