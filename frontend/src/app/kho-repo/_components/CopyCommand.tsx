'use client';

import { toast } from '@/lib/toast';

export function CopyCommand({ command }: { command: string }) {
  async function copy() {
    try {
      await navigator.clipboard.writeText(command);
      toast('Đã chép lệnh');
    } catch {
      toast('Không chép được, hãy bôi đen rồi copy');
    }
  }
  return (
    <div className="mt-3 flex items-center gap-3 rounded-xl bg-stage p-2 pl-4 text-white">
      <code className="min-w-0 flex-1 overflow-x-auto whitespace-nowrap font-mono text-sm">{command}</code>
      <button
        type="button"
        onClick={copy}
        aria-label="Sao chép lệnh"
        title="Sao chép"
        className="grid size-11 shrink-0 place-items-center rounded-lg border border-white/30 hover:border-sun hover:text-sun"
      >
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          className="size-5 fill-none stroke-current stroke-2 [stroke-linecap:round] [stroke-linejoin:round]"
        >
          <path d="M9 9h11v11H9zM5 15H4V4h11v1" />
        </svg>
      </button>
    </div>
  );
}
