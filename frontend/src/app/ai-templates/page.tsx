import type { Metadata } from 'next';
import Link from 'next/link';
import { CategoryMenu } from '@/app/kho-repo/_components/CategoryMenu';
import { RepoToolbar } from '@/app/kho-repo/_components/RepoToolbar';
import { GuideButton, type GuideSection } from '@/components/ui/GuideButton';
import { CopyLinkButton } from '@/components/post/CopyLinkButton';
import { getLibrary } from '@/lib/api';
import { pageMetadata } from '@/lib/seo';
import { number } from './_components/ItemCard';
import { LibraryGrid } from './_components/LibraryGrid';

export const metadata: Metadata = pageMetadata({
  title: 'Skill, agent, MCP cho Claude Code, Codex, Cursor',
  description:
    'Thư viện skill, agent, MCP cho trợ lý lập trình AI: skill cài được cho Claude Code, Codex, Cursor, Antigravity.',
  path: '/ai-templates',
  image: '/ai-templates-cover.webp',
});

type Params = { type?: string; q?: string; category?: string; sort?: string };

function href(params: Params) {
  const qs = new URLSearchParams(Object.entries(params).filter(([, v]) => v) as [string, string][]).toString();
  return qs ? `/ai-templates?${qs}` : '/ai-templates';
}

// mỗi loại là một thứ khác nhau: nói cho người mới biết nó giúp được gì
const TYPE_HINTS: Record<string, string> = {
  skills: 'Skill là bản hướng dẫn để AI làm tốt một loại việc, ví dụ thiết kế giao diện hay review code.',
  agents: 'Agent là một “trợ lý chuyên môn” Claude có thể giao việc, ví dụ chuyên bảo mật hay chuyên database.',
  commands: 'Command là lệnh gõ tắt bắt đầu bằng dấu / để khỏi viết lại yêu cầu dài, ví dụ sinh file test.',
  mcps: 'MCP nối AI với công cụ và dữ liệu bên ngoài, ví dụ GitHub, database hay trình duyệt.',
  plugins: 'Plugin là một bộ gồm nhiều skill, agent và command, cài một lần là có đủ.',
  hooks: 'Hook là việc tự chạy khi có sự kiện, ví dụ báo lên màn hình khi Claude làm xong.',
  settings: 'Setting chỉnh cách Claude Code hoạt động, ví dụ thanh trạng thái theo dõi ngữ cảnh và chi phí.',
  loops: 'Loop là việc Claude lặp lại định kỳ tới khi đạt điều kiện, ví dụ giữ tài liệu khớp với code.',
  mods: 'Mod thêm thành phần vào giao diện Claude Code, ví dụ đồng hồ đo cache ngay trên ô nhập.',
  sandbox: 'Sandbox cho Claude viết và chạy code ở môi trường tách riêng, không đụng thẳng vào máy bạn.',
  templates: 'Template là cấu hình khởi đầu cho một loại dự án, ví dụ ứng dụng Angular.',
};

const GUIDE: GuideSection[] = [
  {
    heading: 'Công cụ và model khác nhau thế nào?',
    list: [
      'Model là “bộ não” viết ra câu trả lời, ví dụ Claude, GPT, Gemini.',
      'Công cụ là nơi bạn ra lệnh cho model đọc và sửa mã: Claude Code, Codex, Antigravity, Cursor, GitHub Copilot, Gemini CLI.',
      'IDE là trình soạn mã, ví dụ VS Code. Công cụ có thể là IDE, tiện ích trong IDE hoặc chạy trong terminal.',
    ],
  },
  {
    heading: 'Các mục ở đây dùng được ở đâu?',
    text: 'Kho nguồn viết cho Claude Code. Công cụ khác thì tùy loại:',
    list: [
      'Skills: theo chuẩn mở Agent Skills, Codex, Antigravity, Cursor, Copilot và Gemini CLI đều đọc được.',
      'MCPs: các công cụ trên đều hỗ trợ MCP, nhưng mỗi công cụ khai báo ở một file cấu hình riêng.',
      'Agents, Hooks: Cursor đọc được một phần; công cụ khác dùng định dạng riêng, phải viết lại.',
      'Các loại còn lại: coi như dành cho Claude Code.',
    ],
  },
  {
    heading: 'Cài một mục',
    steps: true,
    list: [
      'Cần có Node.js và công cụ bạn dùng.',
      'Tìm mục hợp việc của bạn rồi bấm vào xem.',
      'Ở khối “Lệnh cài đặt”, với Skills thì bấm tab tên công cụ bạn dùng: Claude Code, Codex, Antigravity, Cursor, GitHub Copilot hoặc Gemini CLI. Các loại khác chỉ có lệnh của Claude Code.',
      'Bấm biểu tượng sao chép ở góc khối lệnh.',
      'Dán vào terminal đang đứng ở thư mục dự án và chạy.',
      'Mở lại công cụ rồi nhờ nó làm việc như bình thường.',
    ],
  },
  {
    heading: 'Trước khi cài',
    text: 'Đây là nội dung do người khác viết, có skill nhắc tới tính năng chỉ Claude Code mới có. Đọc khối “Nội dung template” trên trang trước (mục có nhiều file thì chọn ở “File trong thư mục”), nhất là Hooks, Settings và MCPs vì chúng có thể chạy lệnh hoặc truy cập dữ liệu trên máy bạn.',
  },
];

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

  // chủ đề lồng dưới loại đang chọn để thấy nó thuộc loại nào; bấm lại tên loại là xem tất cả
  // sidebar chỉ chọn loại; danh mục là ô chọn cạnh ô tìm
  const menu = (
    <div className="space-y-5">
      <CategoryMenu categories={data.types} current={data.type} path="/ai-templates" param="type" label="Loại" />
      <div className="border-t border-line pt-4">
        <h2 className="px-3 pb-1 font-display text-[13px] font-bold">Khám phá</h2>
        <Link
          href={href({ type: data.type, sort: 'trending' })}
          aria-current={sort === 'trending' ? 'page' : undefined}
          className="flex min-h-11 items-center rounded-lg px-3 text-[13px] text-muted hover:bg-card aria-[current]:font-semibold aria-[current]:text-accent lg:min-h-8"
        >
          Đang thịnh hành
        </Link>
      </div>
    </div>
  );
  const stats = [
    [number.format(total), 'Templates'],
    [number.format(data.types.length), 'Loại công cụ'],
    ['Mã nguồn mở', 'Miễn phí'],
  ];

  return (
    <main id="main" className="pb-20">
      <div className="max-w-7xl mx-auto grid items-start gap-x-6 px-4 pt-4 lg:pt-6 lg:grid-cols-[15rem_minmax(0,1fr)]">
        <aside className="hidden lg:block lg:sticky lg:top-16 lg:max-h-[calc(100vh-5rem)] lg:overflow-y-auto lg:border-r lg:border-line lg:pr-3">
          {menu}
        </aside>
        <section aria-label="Danh sách" className="min-w-0">
          <header className="rounded-2xl bg-stage p-5 text-white lg:p-8">
            <h1 className="font-display text-2xl md:text-4xl font-extrabold tracking-tight text-balance">
              Skill, agent và công cụ cho trợ lý lập trình AI
            </h1>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-white/90">
              Những phần cài thêm giúp AI làm đúng việc bạn cần. Lệnh cài dành cho Claude Code; skill dùng được cả ở
              Codex, Antigravity, Cursor, Copilot.
            </p>
            <dl className="mt-4 flex flex-wrap gap-x-8 gap-y-2 border-t border-white/15 pt-4">
              {stats.map(([value, name]) => (
                <div key={name} className="flex flex-row-reverse items-baseline gap-2">
                  <dt className="text-[13px] text-white/85">{name}</dt>
                  <dd className="font-display text-xl font-extrabold tabular-nums">{value}</dd>
                </div>
              ))}
            </dl>
            <div className="mt-3 flex flex-wrap items-center gap-3 text-[13px] text-white/85">
              <GuideButton label="Đây là gì? Cách dùng" title="Hướng dẫn dùng AI Templates" sections={GUIDE} />
              <span>Chia sẻ thư viện này</span>
              <CopyLinkButton />
            </div>
          </header>
          <details key={`${type}|${category}`} className="mt-3 rounded-xl border border-line lg:hidden">
            <summary className="flex min-h-11 cursor-pointer items-center px-3 text-sm font-semibold">
              Loại: {current?.label}
            </summary>
            <div className="max-h-[60vh] overflow-y-auto border-t border-line p-2">{menu}</div>
          </details>
          <h2 className="mt-6 font-display text-2xl font-extrabold tracking-tight">{current?.label}</h2>
          <RepoToolbar
            q={q}
            category={category}
            sort={sort}
            path="/ai-templates"
            label={`Tìm trong ${current?.label ?? 'thư viện'}`}
            sorts={sorts}
            extra={{ type }}
            categories={
              data.categories.length > 0
                ? [['', 'Tất cả danh mục'], ...data.categories.map((c) => [c.key, `${c.label} (${c.count})`])]
                : undefined
            }
          />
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
