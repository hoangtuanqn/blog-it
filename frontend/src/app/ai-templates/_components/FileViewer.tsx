'use client';

import { useQuery } from '@tanstack/react-query';
import axios from 'axios';
import { useRef, useState } from 'react';
import { useDismissOnOutsideOrEscape } from '@/hooks/useDismissOnOutsideOrEscape';
import { CopyButton } from './CopyButton';

type Props = { content: string; files: string[]; sourceUrl: string };

export function FileViewer({ content, files, sourceUrl }: Props) {
  const main = sourceUrl.slice(sourceUrl.lastIndexOf('/') + 1);
  const [file, setFile] = useState(main);
  const [open, setOpen] = useState(false);
  const menu = useRef<HTMLDivElement>(null);
  useDismissOnOutsideOrEscape(open, menu, () => setOpen(false));

  // file phụ lấy thẳng từ GitHub khi người đọc chọn, không lưu vào DB
  const folder = sourceUrl
    .slice(0, -main.length)
    .replace('https://github.com/', 'https://raw.githubusercontent.com/')
    .replace('/blob/', '/');
  const other = useQuery({
    queryKey: ['library', 'file', folder, file],
    queryFn: async () =>
      (await axios.get<string>(folder + encodeURI(file), { responseType: 'text', transformResponse: (data) => data }))
        .data,
    enabled: file !== main,
  });
  const text = file === main ? content : other.data;

  return (
    <>
      {files.length > 1 && (
        <div ref={menu} className="relative mt-10">
          <button
            type="button"
            aria-haspopup="true"
            aria-expanded={open}
            onClick={() => setOpen(!open)}
            className="flex min-h-11 w-full items-center justify-between gap-3 rounded-xl border border-field px-4 text-left text-sm hover:border-accent"
          >
            <span className="min-w-0 truncate">
              <span className="font-semibold">File trong thư mục ({files.length}):</span> {file}
            </span>
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              className={`size-4 shrink-0 fill-none stroke-current stroke-2 ${open ? 'rotate-180' : ''}`}
            >
              <path d="M6 9l6 6 6-6" />
            </svg>
          </button>
          {open && (
            <ul className="absolute inset-x-0 top-full z-20 mt-2 max-h-72 overflow-y-auto rounded-xl border border-line bg-bg p-1.5 shadow-xl">
              {files.map((name) => (
                <li key={name}>
                  <button
                    type="button"
                    aria-pressed={name === file}
                    onClick={() => {
                      setFile(name);
                      setOpen(false);
                    }}
                    className="flex min-h-11 w-full items-center rounded-lg px-3 text-left text-sm break-all hover:bg-card aria-pressed:font-semibold aria-pressed:text-accent"
                  >
                    {name}
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}

      <h2 className="mt-8 font-display text-2xl font-bold tracking-tight">Nội dung template</h2>
      <figure className="code mt-3">
        <figcaption className="code-head">
          <span className="code-label min-w-0 truncate">{file}</span>
          {text !== undefined && <CopyButton text={text} label={`Sao chép ${file}`} />}
        </figcaption>
        {/* file của người khác: chỉ hiện dạng chữ, không dựng HTML */}
        <pre
          // eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- vùng cuộn phải tới được bằng bàn phím
          tabIndex={0}
          aria-label={`Nội dung ${file}`}
          className="max-h-[36rem] overflow-auto whitespace-pre-wrap break-words"
        >
          {text ?? (other.isError ? 'Không tải được file, hãy thử lại hoặc mở trên GitHub.' : 'Đang tải…')}
        </pre>
      </figure>
    </>
  );
}
