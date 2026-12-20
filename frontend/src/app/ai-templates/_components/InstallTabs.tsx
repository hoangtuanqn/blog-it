'use client';

import { useState } from 'react';
import { CopyCommand } from '@/app/kho-repo/_components/CopyCommand';

// tên cờ -a theo tài liệu vercel-labs/skills (docs/agents.md)
const TOOLS = [
  { id: 'claude-code', label: 'Claude Code' },
  { id: 'codex', label: 'Codex' },
  { id: 'antigravity', label: 'Antigravity' },
  { id: 'cursor', label: 'Cursor' },
  { id: 'github-copilot', label: 'GitHub Copilot' },
  { id: 'gemini-cli', label: 'Gemini CLI' },
];

export function InstallTabs({ command, sourceUrl }: { command: string; sourceUrl: string }) {
  const [tool, setTool] = useState(TOOLS[0].id);
  // công cụ khác cài thẳng từ thư mục skill trên GitHub
  const folder = sourceUrl.replace('/blob/HEAD/', '/tree/main/').replace(/\/SKILL\.md$/, '');

  return (
    <>
      <div role="group" aria-label="Chọn công cụ bạn dùng" className="mt-3 flex flex-wrap gap-2">
        {TOOLS.map(({ id, label }) => (
          <button
            key={id}
            type="button"
            aria-pressed={id === tool}
            onClick={() => setTool(id)}
            className="min-h-11 rounded-full border border-field px-4 text-[13px] font-semibold hover:border-accent aria-pressed:border-accent aria-pressed:bg-accent aria-pressed:text-onacc"
          >
            {label}
          </button>
        ))}
      </div>
      <CopyCommand command={tool === TOOLS[0].id ? command : `npx skills add ${folder} -a ${tool}`} />
      <p className="mt-2 text-[13px] text-muted">
        Chạy trong thư mục dự án (cần Node.js). Một số skill nhắc tới tính năng chỉ Claude Code có.
      </p>
    </>
  );
}
