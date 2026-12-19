import { useEffect } from 'react';
import { ACTIVE_HEADING_OFFSET_PX, MOBILE_BAR_REVEAL_SCROLL_PX } from '@/config/constants';

const ACTIVE_LINK_CLASSES = ['border-accent', 'text-fg'];

function computeProgress(article: HTMLElement) {
  const total = article.offsetHeight - innerHeight * 0.6;
  const scrolled = -article.getBoundingClientRect().top + innerHeight * 0.2;
  return Math.min(1, Math.max(0, scrolled / total));
}

function findActiveHeadingIndex(headings: (HTMLElement | null)[]) {
  const firstBelow = headings.findIndex((h) => h && h.getBoundingClientRect().top > ACTIVE_HEADING_OFFSET_PX);
  return firstBelow < 0 ? headings.length - 1 : Math.max(0, firstBelow - 1);
}

export function useArticleReadingProgress(minutes: number) {
  useEffect(() => {
    const article = document.querySelector<HTMLElement>('.article');
    if (!article) return;
    const links = [...document.querySelectorAll<HTMLAnchorElement>('.toc-link')];
    const headings = links.map((a) => document.getElementById(decodeURIComponent(a.hash.slice(1))));
    const progressBar = document.getElementById('bar2');
    const percentLabel = document.getElementById('pct');
    const minutesLeftLabel = document.getElementById('left');
    const mobileBar = document.getElementById('mbar');

    const handleScroll = () => {
      const progress = computeProgress(article);
      if (progressBar) progressBar.style.width = `${progress * 100}%`;
      if (percentLabel) percentLabel.textContent = String(Math.round(progress * 100));
      if (minutesLeftLabel) minutesLeftLabel.textContent = String(Math.max(0, Math.ceil(minutes * (1 - progress))));
      const activeIndex = findActiveHeadingIndex(headings);
      links.forEach((link, n) => {
        ACTIVE_LINK_CLASSES.forEach((cls) => link.classList.toggle(cls, n === activeIndex));
      });
      if (mobileBar) {
        mobileBar.inert = scrollY < MOBILE_BAR_REVEAL_SCROLL_PX;
        mobileBar.classList.toggle('translate-y-full', mobileBar.inert);
      }
    };

    addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();
    return () => removeEventListener('scroll', handleScroll);
  }, [minutes]);
}
