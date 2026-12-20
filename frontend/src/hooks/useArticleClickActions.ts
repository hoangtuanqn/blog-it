import { useEffect } from 'react';
import { COPY_FEEDBACK_MS } from '@/config/constants';
import { CHECK_ICON, COPY_ICON } from '@/lib/codeBlock';
import { toast } from '@/lib/toast';

async function copyCodeBlock(button: HTMLButtonElement) {
  try {
    await navigator.clipboard.writeText(button.closest('figure')!.querySelector('pre')!.innerText);
    button.innerHTML = CHECK_ICON;
    toast('Đã chép code');
    setTimeout(() => (button.innerHTML = COPY_ICON), COPY_FEEDBACK_MS);
  } catch {
    toast('Không chép được code');
  }
}

function selectCodeTab(tab: HTMLButtonElement, group: Element) {
  const tabs = [...group.querySelectorAll('.tab-btn')];
  const panels = [...group.querySelectorAll<HTMLElement>('[data-panel]')];
  const selectedIndex = tabs.indexOf(tab);
  tabs.forEach((t, i) => t.setAttribute('aria-pressed', String(i === selectedIndex)));
  panels.forEach((p, i) => (p.hidden = i !== selectedIndex));
}

export function useArticleClickActions() {
  useEffect(() => {
    const article = document.querySelector<HTMLElement>('.article');
    if (!article) return;

    const handleClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      const copyButton = target.closest<HTMLButtonElement>('[data-copy]');
      if (copyButton && article.contains(copyButton)) {
        void copyCodeBlock(copyButton);
        return;
      }
      const tab = target.closest<HTMLButtonElement>('.tab-btn');
      const group = tab?.closest('[data-tabs]');
      if (tab && group) selectCodeTab(tab, group);
    };

    document.addEventListener('click', handleClick);
    return () => document.removeEventListener('click', handleClick);
  }, []);
}
