'use client';

import { toast } from '@/lib/toast';

export function CopyLinkButton() {
  async function copy() {
    try {
      await navigator.clipboard.writeText(location.href);
      toast('Đã chép liên kết');
    } catch {
      toast('Không chép được, hãy copy từ thanh địa chỉ');
    }
  }
  return (
    <button
      type="button"
      onClick={copy}
      aria-label="Sao chép liên kết"
      data-tip="Sao chép liên kết"
      className="share-btn"
    >
      <svg
        width="16"
        height="16"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M10 13a5 5 0 0 0 7.07 0l3-3a5 5 0 0 0-7.07-7.07l-1.5 1.5" />
        <path d="M14 11a5 5 0 0 0-7.07 0l-3 3a5 5 0 0 0 7.07 7.07l1.5-1.5" />
      </svg>
    </button>
  );
}
