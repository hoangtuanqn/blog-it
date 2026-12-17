import { useEffect } from 'react';

export type Shot = { src: string; alt: string; caption: string };

const ARTICLE_IMAGE_SELECTOR = '.article img:not([data-no-zoom])';

type OnOpen = (shots: Shot[], index: number) => void;

function toShot(img: HTMLImageElement): Shot {
  return {
    src: img.currentSrc || img.src,
    alt: img.alt,
    caption: img.closest('figure')?.querySelector('figcaption')?.textContent ?? img.alt,
  };
}

export function useArticleImageClick(onOpen: OnOpen) {
  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      const clicked = (e.target as HTMLElement).closest<HTMLImageElement>(ARTICLE_IMAGE_SELECTOR);
      if (!clicked) return;
      const images = [...document.querySelectorAll<HTMLImageElement>(ARTICLE_IMAGE_SELECTOR)];
      onOpen(images.map(toShot), images.indexOf(clicked));
    };
    document.addEventListener('click', handleClick);
    return () => document.removeEventListener('click', handleClick);
  }, [onOpen]);
}
