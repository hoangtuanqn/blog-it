'use client';

import { FaRegCopy } from 'react-icons/fa6';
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
      title={label}
      className="grid size-11 shrink-0 place-items-center rounded-lg border border-line hover:border-accent hover:text-accent"
    >
      <FaRegCopy aria-hidden="true" className="size-5" />
    </button>
  );
}
