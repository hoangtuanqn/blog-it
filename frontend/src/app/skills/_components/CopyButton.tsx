'use client';

import { toast } from '@/lib/toast';

export function CopyButton({ text, label }: { text: string; label: string }) {
  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      toast('Đã chép');
    } catch {
      toast('Không chép được, hãy bôi đen rồi copy');
    }
  }
  return (
    <button
      type="button"
      onClick={copy}
      aria-label={label}
      className="inline-flex min-h-11 shrink-0 items-center rounded-lg border border-line px-3 text-sm font-semibold hover:border-accent hover:text-accent"
    >
      Chép
    </button>
  );
}
