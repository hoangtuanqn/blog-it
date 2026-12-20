'use client';

import { toast } from '@/lib/toast';

async function copy(text: string) {
  try {
    await navigator.clipboard.writeText(text);
    toast('Đã chép');
  } catch {
    toast('Không chép được, hãy bôi đen rồi copy');
  }
}

export function CopyButton({ text, label }: { text: string; label: string }) {
  return (
    <button
      type="button"
      onClick={() => copy(text)}
      aria-label={label}
      className="inline-flex min-h-11 shrink-0 items-center rounded-lg border border-line px-3 text-sm font-semibold hover:border-accent hover:text-accent"
    >
      Chép
    </button>
  );
}

export function PromptList({ prompts }: { prompts: string[] }) {
  return (
    <ul className="mt-3 space-y-2">
      {prompts.map((prompt) => (
        <li key={prompt} className="flex items-start gap-3 rounded-xl border border-line bg-card p-3">
          <p className="min-w-0 flex-1 self-center text-sm">{prompt}</p>
          <CopyButton text={prompt} label={`Chép prompt: ${prompt}`} />
        </li>
      ))}
    </ul>
  );
}
