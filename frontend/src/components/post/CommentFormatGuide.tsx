import { EditorIcon } from '@/components/post/EditorIcon';
import { useModalDialog } from '@/hooks/useModalDialog';
import { LANG_LIST, renderComment } from '@/lib/commentMarkdown';

const SYNTAX_EXAMPLES: [string, string][] = [
  ['**đậm**  và  *nghiêng*', 'In đậm, in nghiêng'],
  ['`npm install`', 'Code trong dòng'],
  ['```go\nfunc main() {}\n```', 'Khối code, tô màu theo ngôn ngữ (go, js, ts, python, php, sql, bash...)'],
  ['> câu trích dẫn', 'Trích dẫn'],
  ['- mục một\n- mục hai', 'Danh sách'],
  ['[Go](https://go.dev)', 'Liên kết (chỉ http/https)'],
  [':tada:  :+1:  :fire:', 'Emoji bằng mã, hoặc bấm nút 😊'],
];

const SHORTCUTS: [string, string][] = [
  ['Ctrl + B', 'In đậm'],
  ['Ctrl + I', 'In nghiêng'],
  ['Ctrl + Enter', 'Gửi bình luận'],
];

type Props = { isOpen: boolean; onClose: () => void };

export function CommentFormatGuide({ isOpen, onClose }: Props) {
  const dialogRef = useModalDialog(isOpen);

  return (
    <dialog
      ref={dialogRef}
      onClose={onClose}
      onClick={(e) => e.target === dialogRef.current && onClose()}
      aria-label="Hướng dẫn định dạng bình luận"
      className="m-auto w-[min(40rem,calc(100vw-2rem))] rounded-2xl border border-line bg-bg p-0 text-fg shadow-2xl backdrop:bg-black/50"
    >
      <div className="flex items-center justify-between border-b border-line px-5 py-3">
        <h3 className="text-base font-bold">Cách định dạng bình luận</h3>
        <button
          type="button"
          onClick={onClose}
          aria-label="Đóng"
          className="grid h-8 w-8 place-items-center rounded-full text-muted hover:bg-accent/10 hover:text-accent"
        >
          <EditorIcon>
            <path d="M18 6 6 18M6 6l12 12" />
          </EditorIcon>
        </button>
      </div>
      <div className="max-h-[70vh] overflow-y-auto px-5 py-4">
        <p className="mb-3 text-sm text-muted">
          Gõ ký hiệu bên trái, kết quả giống cột bên phải. Bấm các nút trên thanh công cụ nếu không muốn nhớ ký hiệu.
        </p>
        <div className="divide-y divide-line rounded-xl border border-line">
          {SYNTAX_EXAMPLES.map(([source, label]) => (
            <div key={source} className="grid gap-3 px-3 py-2.5 sm:grid-cols-2">
              <div>
                <pre className="whitespace-pre-wrap rounded-md bg-card px-2.5 py-1.5 font-mono text-xs">{source}</pre>
                <p className="mt-1 text-xs text-muted">{label}</p>
              </div>
              <div className="cmt text-sm" dangerouslySetInnerHTML={{ __html: renderComment(source) }} />
            </div>
          ))}
        </div>
        <h4 className="mb-1 mt-5 text-sm font-bold">Ngôn ngữ khối code</h4>
        <p className="mb-2 text-xs text-muted">
          Gõ tên ngôn ngữ ngay sau ba dấu ```. Các ngôn ngữ dưới đây được nhận tên và tô từ khóa, chuỗi, chú thích. Ngôn
          ngữ khác vẫn dùng được, chỉ tô cơ bản.
        </p>
        <ul className="flex flex-wrap gap-1.5">
          {LANG_LIST.map(([key, name]) => (
            <li key={key} className="rounded-md border border-line bg-card px-2 py-1 text-xs">
              <code className="font-mono text-accent">{key}</code> <span className="text-muted">{name}</span>
            </li>
          ))}
        </ul>
        <h4 className="mb-2 mt-5 text-sm font-bold">Phím tắt</h4>
        <ul className="grid gap-2 text-sm sm:grid-cols-3">
          {SHORTCUTS.map(([keys, action]) => (
            <li key={keys} className="flex items-center gap-2">
              <kbd className="rounded border border-line bg-card px-1.5 py-0.5 font-mono text-xs">{keys}</kbd>
              <span className="text-muted">{action}</span>
            </li>
          ))}
        </ul>
      </div>
    </dialog>
  );
}
