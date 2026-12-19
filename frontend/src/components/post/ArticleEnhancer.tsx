'use client';

import { useArticleClickActions } from '@/hooks/useArticleClickActions';
import { useArticleReadingProgress } from '@/hooks/useArticleReadingProgress';
import { toast } from '@/lib/toast';

async function copyPageLink() {
  try {
    await navigator.clipboard.writeText(location.href);
    toast('Đã chép liên kết');
  } catch {
    toast('Không chép được, hãy copy từ thanh địa chỉ');
  }
}

async function handleShare() {
  if (!navigator.share) return copyPageLink();
  try {
    await navigator.share({ title: document.title, url: location.href });
  } catch (error) {
    // người dùng đóng hộp thoại chia sẻ sẽ ném AbortError, không phải lỗi
    if (!(error instanceof DOMException && error.name === 'AbortError')) await copyPageLink();
  }
}

export function ArticleEnhancer({ minutes }: { minutes: number }) {
  useArticleReadingProgress(minutes);
  useArticleClickActions();

  return (
    <div
      id="mbar"
      className="lg:hidden fixed inset-x-0 bottom-[calc(3.5rem+env(safe-area-inset-bottom))] z-40 translate-y-full transition-transform duration-300 border-t border-line bg-bg/95 backdrop-blur px-4 py-2"
    >
      <div className="mx-auto flex max-w-md gap-2">
        <button
          type="button"
          onClick={handleShare}
          className="flex-1 min-h-11 rounded-full bg-accent text-onacc font-semibold hover:opacity-90 transition"
        >
          Chia sẻ bài viết
        </button>
        <button
          type="button"
          // không truyền behavior để theo CSS, vốn tắt cuộn mượt khi người dùng chọn giảm chuyển động
          onClick={() => scrollTo({ top: 0 })}
          aria-label="Lên đầu trang"
          className="min-h-11 w-11 grid place-items-center rounded-full border border-line text-muted hover:text-fg"
        >
          ↑
        </button>
      </div>
    </div>
  );
}
