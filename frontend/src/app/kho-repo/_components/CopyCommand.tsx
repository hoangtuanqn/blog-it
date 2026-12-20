'use client';

import { toast } from '@/lib/toast';
import { COPY_ICON } from '@/lib/codeBlock';

export function CopyCommand({ command, tabs }: { command: string; tabs?: React.ReactNode }) {
  async function copy() {
    try {
      await navigator.clipboard.writeText(command);
      toast('Đã chép lệnh');
    } catch {
      toast('Không chép được, hãy bôi đen rồi copy');
    }
  }
  return (
    <figure className="code mt-3">
      <figcaption className="code-head">
        {tabs ?? <span className="code-label">Terminal</span>}
        <button
          type="button"
          onClick={copy}
          aria-label="Sao chép lệnh"
          title="Sao chép"
          className="code-copy"
          dangerouslySetInnerHTML={{ __html: COPY_ICON }}
        />
      </figcaption>
      <pre className="whitespace-pre-wrap break-words">
        <code>{command}</code>
      </pre>
    </figure>
  );
}
