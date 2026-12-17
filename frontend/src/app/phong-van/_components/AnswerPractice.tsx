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
export function AnswerPractice({ id, best }: { id: number; best: number | null }) {
  const me = useMe();
  const [answer, setAnswer] = useState('');
  const [top, setTop] = useState(best);
  const dictation = useDictation((text) => setAnswer((old) => `${old} ${text}`.trim().slice(0, ANSWER_MAX)));
  const grading = useMutation({
    mutationFn: () => gradeAnswer(id, answer.trim()),
    onSuccess: ({ score }) => setTop((old) => Math.max(old ?? 0, score)),
  });
  const grade = grading.data;
  const count = answer.trim().length;
  const tooShort = count < ANSWER_MIN;

  const submit = () => {
    if (!me) return openLogin();
    dictation.stop();
    grading.mutate();
  };

  return (
    <section className="mt-6 rounded-2xl border border-line p-4 md:p-5">
      <div className="flex items-baseline justify-between gap-3">
        <h2 className="font-display text-lg font-bold">
          <label htmlFor="practice-answer">Trả lời thử</label>
        </h2>
        {top !== null && (
          <p className="text-sm text-muted">
            Cao nhất <span className="font-bold text-accent">{top}/10</span>
          </p>
        )}
      </div>
      <textarea
        id="practice-answer"
        value={answer}
        onChange={(event) => setAnswer(event.target.value)}
        maxLength={ANSWER_MAX}
        rows={4}
        placeholder={dictation.supported ? 'Bấm micro để nói, hoặc gõ vào đây' : 'Gõ câu trả lời của bạn'}
        className="mt-3 block w-full resize-y rounded-xl bg-card px-4 py-3 text-base leading-relaxed outline-none ring-accent placeholder:text-muted focus:ring-2"
      />
      {dictation.interim && <p className="mt-2 text-sm italic text-muted">{dictation.interim}</p>}
      <div className="mt-3 flex items-center gap-3">
        {dictation.supported && (
          <button
            type="button"
            aria-pressed={dictation.listening}
            aria-label={dictation.listening ? 'Dừng nghe' : 'Nói câu trả lời'}
            onClick={dictation.toggle}
            className={`grid h-11 w-11 shrink-0 place-items-center rounded-full transition hover:opacity-90 ${dictation.listening ? 'bg-rose-600 text-white motion-safe:animate-pulse' : 'bg-sun text-onsun'}`}
          >
            <MicIcon />
          </button>
        )}
        <span className="text-sm text-muted">
          {dictation.listening ? 'Đang nghe...' : count > 0 && tooShort && `Thêm ${ANSWER_MIN - count} ký tự`}
        </span>
        <button
          type="button"
          onClick={submit}
          disabled={me === undefined || tooShort || grading.isPending}
          className="ml-auto min-h-11 rounded-full bg-accent px-6 font-semibold text-onacc transition hover:opacity-90 disabled:opacity-40"
        >
          {grading.isPending ? 'Đang chấm...' : 'Chấm điểm'}
        </button>
      </div>
      {(dictation.error || grading.isError) && (
        <p role="alert" className="mt-3 text-sm text-rose-600">
          {dictation.error || grading.error?.message}
        </p>
      )}
      <div aria-live="polite">{grade && <Result grade={grade} />}</div>
    </section>
  );
}

function Result({ grade }: { grade: Grade }) {
  const { score, covered, missing, wrong, better, remaining } = grade;
  const tone = score >= 7 ? 'text-emerald-500' : score >= 4 ? 'text-accent' : 'text-rose-500';
  const rows = [
    ...covered.map((text) => ({ text, label: 'Đúng', mark: '✓', color: 'text-emerald-500' })),
    ...wrong.map((text) => ({ text, label: 'Sai', mark: '✕', color: 'text-rose-500' })),
    ...missing.map((text) => ({ text, label: 'Còn thiếu', mark: '+', color: 'text-muted' })),
  ];
  return (
    <div className="mt-4 border-t border-line pt-4">
      <p className="leading-relaxed">
        <span className={`mr-2 font-display text-2xl font-extrabold ${tone}`}>{score}/10</span>
        {better}
      </p>
      <ul className="mt-3 space-y-1.5">
        {rows.map((row) => (
          <li key={row.label + row.text} className="flex gap-2.5">
            <span className={`w-4 shrink-0 text-center font-bold ${row.color}`} aria-hidden="true">
              {row.mark}
            </span>
            <span>
              <span className="sr-only">{row.label}: </span>
              {row.text}
            </span>
          </li>
        ))}
      </ul>
      <p className="mt-3 text-xs text-muted">
        Còn {remaining} lượt chấm.{' '}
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
      className="h-5 w-5"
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
