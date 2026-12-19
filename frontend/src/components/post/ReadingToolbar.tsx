'use client';

import { useState } from 'react';
import { SiteMenuButton } from '@/components/layout/SiteMenu';
import { SaveButton } from '@/components/post/SaveButton';
import { READ_SCALE, TOOLBAR_REVEAL_SCROLL_PX } from '@/config/constants';
import { useScrolledPast } from '@/hooks/useScrolledPast';
import type { SavedItem } from '@/lib/saved';
import { toast } from '@/lib/toast';

const BUTTON_CLASS = 'grid h-11 w-11 place-items-center rounded-full text-muted hover:bg-card hover:text-fg';

async function copyPageLink() {
  try {
    await navigator.clipboard.writeText(location.href);
    toast('Đã chép liên kết');
  } catch {
    toast('Không chép được, hãy copy từ thanh địa chỉ');
  }
}

async function sharePage() {
  if (!navigator.share) return copyPageLink();
  try {
    await navigator.share({ title: document.title, url: location.href });
  } catch (error) {
    // người dùng đóng hộp thoại chia sẻ sẽ ném AbortError, không phải lỗi
    if (!(error instanceof DOMException && error.name === 'AbortError')) await copyPageLink();
  }
}

const applyScale = (scale: number) => document.documentElement.style.setProperty('--read-scale', String(scale));

// cỡ chữ chỉ sống trên thẻ html, tải lại trang là về mặc định
const currentScale = () => Number(document.documentElement.style.getPropertyValue('--read-scale')) || READ_SCALE.min;

function ReadScaleSlider({ initial }: { initial: number }) {
  const [scale, setScale] = useState(initial);

  return (
    <div className="flex items-center gap-3 border-t border-line px-4">
      <span aria-hidden="true" className="text-xs font-bold">
        Aa
      </span>
      <input
        type="range"
        aria-label="Cỡ chữ"
        aria-valuetext={`${Math.round(scale * 100)}%`}
        {...READ_SCALE}
        value={scale}
        onChange={(e) => {
          const next = Number(e.target.value);
          setScale(next);
          applyScale(next);
        }}
        className="h-12 flex-1 accent-accent"
      />
      <span aria-hidden="true" className="text-xl font-bold">
        Aa
      </span>
    </div>
  );
}

export function ReadingToolbar({ item }: { item: SavedItem }) {
  const visible = useScrolledPast(TOOLBAR_REVEAL_SCROLL_PX);
  const [isSliderOpen, setIsSliderOpen] = useState(false);

  return (
    <div
      inert={!visible}
      className="lg:hidden fixed inset-x-0 top-0 z-[35] border-b border-line bg-bg/95 backdrop-blur transition-transform duration-300 [&[inert]]:-translate-y-full"
    >
      <div role="toolbar" aria-label="Công cụ đọc bài" className="flex h-14 items-center gap-1 px-2">
        <SiteMenuButton className="mr-auto" />
        <a href="#binh-luan" aria-label="Bình luận" className={BUTTON_CLASS}>
          <svg
            aria-hidden="true"
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          >
            <path d="M4 4h16v12H9l-5 4V4z" strokeLinejoin="round" />
          </svg>
        </a>
        <button type="button" onClick={sharePage} aria-label="Chia sẻ bài viết" className={BUTTON_CLASS}>
          <svg
            aria-hidden="true"
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          >
            <path d="M14 5l7 7-7 7v-4c-6 0-9 1-11 4 0-6 3-10 11-10V5z" strokeLinejoin="round" />
          </svg>
        </button>
        <SaveButton item={item} compact />
        <button
          type="button"
          onClick={() => setIsSliderOpen(!isSliderOpen)}
          aria-label="Đổi cỡ chữ"
          aria-expanded={isSliderOpen}
          className={`${BUTTON_CLASS} font-bold`}
        >
          Aa
        </button>
      </div>
      {isSliderOpen && <ReadScaleSlider initial={currentScale()} />}
    </div>
  );
}
