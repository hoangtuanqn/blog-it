'use client';

import { useState } from 'react';
import { CopyCommand } from '@/app/kho-repo/_components/CopyCommand';

const AGENTS = [
  { id: 'claude-code', label: 'Claude Code', folder: '.claude/skills/' },
  { id: 'codex', label: 'Codex', folder: '.agents/skills/' },
  { id: 'cursor', label: 'Cursor', folder: '.agents/skills/' },
];

export function InstallTabs({ source, name }: { source: string; name: string }) {
  const [agent, setAgent] = useState(AGENTS[0]);
  return (
    <div className="mt-3">
      <div role="group" aria-label="Công cụ bạn dùng" className="flex gap-2">
        {AGENTS.map((item) => (
          <button
            key={item.id}
            type="button"
            aria-pressed={item.id === agent.id}
            onClick={() => setAgent(item)}
            className="min-h-11 whitespace-nowrap rounded-full border border-line px-3 sm:px-4 text-sm font-semibold hover:border-accent aria-pressed:border-accent aria-pressed:text-accent"
          >
            {item.label}
          </button>
        ))}
      </div>
      <CopyCommand command={`npx skills add ${source} --skill ${name} -a ${agent.id}`} />
      <p className="mt-2 text-[13px] text-muted">
        Cài vào thư mục <code>{agent.folder}</code> của dự án.
      </p>
    </div>
  );
}
