'use client';

import { useMutation } from '@tanstack/react-query';
import Link from 'next/link';
import { useState } from 'react';
import { gradeAnswer } from '@/api-requests/interview';
import { useDictation } from '@/hooks/useDictation';
import { useMe } from '@/hooks/useMe';
import { openLogin } from '@/lib/auth';
import type { Grade } from '@/lib/interview';

// khớp với giới hạn ở máy chủ
const ANSWER_MIN = 20;
const ANSWER_MAX = 4000;

/** Trả lời bằng chữ hoặc giọng nói rồi để AI chấm. */
export function AnswerPractice({ id }: { id: number }) {
  const me = useMe();
  const [answer, setAnswer] = useState('');
  const dictation = useDictation((text) => setAnswer((old) => `${old} ${text}`.trim().slice(0, ANSWER_MAX)));
  const grading = useMutation({ mutationFn: () => gradeAnswer(id, answer.trim()) });
  const grade = grading.data;
  const tooShort = answer.trim().length < ANSWER_MIN;

  const submit = () => {
    if (!me) return openLogin();
    dictation.stop();
    grading.mutate();
  };

  const count = answer.trim().length;

  return (
    <section className="mt-6">
      <div className="overflow-hidden rounded-3xl border border-line bg-card transition focus-within:border-accent">
        <div className="px-5 pt-5 md:px-6">
          <h2 className="font-display text-lg font-bold">
            <label htmlFor="practice-answer">Trả lời như đang phỏng vấn</label>
          </h2>
          <p className="text-sm text-muted">Nói đúng bản chất là được, không cần thuộc lòng đáp án.</p>
        </div>
        <textarea
          id="practice-answer"
          value={answer}
          onChange={(event) => setAnswer(event.target.value)}
          maxLength={ANSWER_MAX}
          rows={5}
          placeholder={dictation.supported ? 'Bấm micro rồi nói, hoặc gõ vào đây' : 'Gõ câu trả lời của bạn'}
          className="block w-full resize-y bg-transparent px-5 py-4 text-base leading-relaxed outline-none placeholder:text-muted md:px-6"
        />
        {dictation.interim && <p className="px-5 pb-3 italic text-muted md:px-6">{dictation.interim}</p>}
        <div className="flex flex-wrap items-center gap-3 border-t border-line bg-bg px-4 py-3 md:px-5">
          {dictation.supported && (
            <button
              type="button"
              aria-pressed={dictation.listening}
              onClick={dictation.toggle}
              className="group flex min-h-12 items-center gap-3 text-sm font-semibold"
            >
              <span
                className={`relative grid h-12 w-12 place-items-center rounded-full transition group-hover:scale-105 ${dictation.listening ? 'bg-rose-600 text-white' : 'bg-sun text-onsun'}`}
              >
                {dictation.listening && (
                  <span className="absolute inset-0 rounded-full bg-rose-600/40 motion-safe:animate-ping" />
                )}
                <MicIcon />
              </span>
              {dictation.listening ? 'Đang nghe, bấm để dừng' : 'Nói câu trả lời'}
            </button>
          )}
          <span className="ml-auto text-sm tabular-nums text-muted">
            {tooShort ? `Còn thiếu ${ANSWER_MIN - count} ký tự` : `${count} ký tự`}
          </span>
          <button
            type="button"
            onClick={submit}
            disabled={me === undefined || tooShort || grading.isPending}
            className="min-h-12 w-full rounded-full bg-accent px-8 font-semibold text-onacc transition hover:opacity-90 disabled:opacity-40 sm:w-auto"
          >
            {grading.isPending ? 'Đang chấm...' : 'Chấm điểm'}
          </button>
        </div>
      </div>
      {(dictation.error || grading.isError) && (
        <p role="alert" className="mt-3 rounded-xl bg-rose-500/10 px-4 py-3 text-sm">
          {dictation.error || grading.error?.message}
        </p>
      )}

      <div aria-live="polite">{grade && <Result grade={grade} />}</div>
    </section>
  );
}

function Result({ grade }: { grade: Grade }) {
  const { score, covered, missing, wrong, better, remaining } = grade;
  const tone = score >= 8 ? 'text-emerald-500' : score >= 5 ? 'text-sun' : 'text-rose-500';
  const rows = [
    ...covered.map((text) => ({ text, label: 'Đã nêu', mark: '✓', style: 'bg-emerald-500 text-white' })),
    ...wrong.map((text) => ({ text, label: 'Nói sai', mark: '✕', style: 'bg-rose-600 text-white' })),
    ...missing.map((text) => ({ text, label: 'Còn thiếu', mark: '+', style: 'border-2 border-dashed border-muted' })),
  ];
  return (
    <div className="mt-4 rounded-3xl border border-line p-5 md:p-6">
      <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-center sm:gap-6">
        <div className="relative grid h-24 w-24 shrink-0 place-items-center">
          <svg viewBox="0 0 36 36" className="absolute inset-0 -rotate-90" aria-hidden="true">
            <circle cx="18" cy="18" r="16" fill="none" strokeWidth="3" className="stroke-line" />
            <circle
              cx="18"
              cy="18"
              r="16"
              fill="none"
              stroke="currentColor"
              strokeWidth="3"
              strokeLinecap="round"
              pathLength="10"
              strokeDasharray={`${score} 10`}
              className={tone}
            />
          </svg>
          <p className="font-display text-3xl font-extrabold">
            {score}
            <span className="text-sm text-muted">/10</span>
          </p>
        </div>
        <p className="leading-relaxed">{better}</p>
      </div>
      <ul className="mt-6 divide-y divide-line border-t border-line">
        {rows.map((row) => (
          <li key={row.label + row.text} className="flex items-start gap-3 py-3">
            <span
              className={`mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full text-xs font-bold ${row.style}`}
              aria-hidden="true"
            >
              {row.mark}
            </span>
            <span className="flex-1">{row.text}</span>
            <span className="shrink-0 pt-0.5 text-xs font-semibold text-muted">{row.label}</span>
          </li>
        ))}
      </ul>
      <p className="mt-3 text-sm text-muted">
        Còn {remaining} lượt chấm. AI có thể chấm sai, hãy so với đáp án mẫu.{' '}
        {remaining === 0 && (
          <Link href="/phong-van/bang-gia" className="font-semibold text-accent underline">
            Xem gói VIP
          </Link>
        )}
      </p>
    </div>
  );
}

function MicIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      className="relative h-5 w-5"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      aria-hidden="true"
    >
      <rect x="9" y="3" width="6" height="11" rx="3" />
      <path d="M5 11a7 7 0 0 0 14 0M12 18v3" />
    </svg>
  );
}
