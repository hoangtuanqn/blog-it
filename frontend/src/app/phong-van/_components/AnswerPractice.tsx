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
      <div className="rounded-3xl border border-line bg-bg px-4 pb-4 pt-7 shadow-xl shadow-black/5 md:px-6 md:pb-6">
        <div className="text-center">
          <h2 className="font-display text-2xl font-extrabold tracking-tight">Đến lượt bạn</h2>
          <p className="mt-1 text-sm text-muted">Nói đúng bản chất là được, không cần thuộc lòng đáp án.</p>
          {dictation.supported && (
            <button
              type="button"
              aria-pressed={dictation.listening}
              onClick={dictation.toggle}
              className="group mt-4 inline-flex flex-col items-center gap-1 text-sm font-semibold"
            >
              <span className="relative grid h-28 w-28 place-items-center">
                <svg
                  viewBox="0 0 64 64"
                  className={`absolute inset-0 ${dictation.listening ? 'text-rose-500' : 'text-sun'}`}
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  aria-hidden="true"
                >
                  <path d="M40 6C22 1 5 14 5 32s14 28 29 27 26-13 25-29S46 6 27 9" />
                </svg>
                {dictation.listening && (
                  <span className="absolute h-20 w-20 rounded-full bg-rose-500/30 motion-safe:animate-ping" />
                )}
                <span
                  className={`relative grid h-20 w-20 place-items-center rounded-full shadow-lg transition group-hover:scale-105 group-active:scale-95 ${dictation.listening ? 'bg-rose-600 text-white' : 'bg-sun text-onsun'}`}
                >
                  <MicIcon />
                </span>
              </span>
              {dictation.listening ? 'Đang nghe, bấm để dừng' : 'Bấm để nói'}
            </button>
          )}
        </div>

        <div className="mt-5 rounded-2xl bg-card ring-accent transition focus-within:ring-2">
          <label htmlFor="practice-answer" className="sr-only">
            Câu trả lời của bạn
          </label>
          <textarea
            id="practice-answer"
            value={answer}
            onChange={(event) => setAnswer(event.target.value)}
            maxLength={ANSWER_MAX}
            rows={4}
            placeholder={dictation.supported ? 'Lời bạn nói hiện ở đây, gõ cũng được' : 'Gõ câu trả lời của bạn'}
            className="block w-full resize-y rounded-2xl bg-transparent px-4 py-4 text-base leading-relaxed outline-none placeholder:text-muted"
          />
          {dictation.interim && <p className="px-4 pb-3 italic text-muted">{dictation.interim}</p>}
        </div>

        <div className="mt-4 flex flex-col items-center gap-2 sm:flex-row sm:justify-between">
          <span className="text-sm tabular-nums text-muted">
            {tooShort ? `Thêm ${ANSWER_MIN - count} ký tự nữa là chấm được` : `${count} ký tự`}
          </span>
          <button
            type="button"
            onClick={submit}
            disabled={me === undefined || tooShort || grading.isPending}
            className="min-h-12 w-full rounded-full bg-accent px-10 font-semibold text-onacc shadow-lg shadow-accent/25 transition hover:opacity-90 disabled:bg-card disabled:text-muted disabled:shadow-none sm:w-auto"
          >
            {grading.isPending ? 'Đang chấm...' : grade ? 'Chấm lại' : 'Chấm điểm'}
          </button>
        </div>
      </div>
      {(dictation.error || grading.isError) && (
        <p role="alert" className="mt-3 rounded-2xl bg-rose-500/10 px-4 py-3 text-sm">
          {dictation.error || grading.error?.message}
        </p>
      )}

      <div aria-live="polite">{grade && <Result grade={grade} />}</div>
    </section>
  );
}

const VERDICTS = [
  { from: 9, title: 'Xuất sắc!', band: 'bg-emerald-500/10', ring: 'text-emerald-500' },
  { from: 7, title: 'Ổn rồi đó', band: 'bg-emerald-500/10', ring: 'text-emerald-500' },
  { from: 4, title: 'Sắp tới rồi', band: 'bg-sun/15', ring: 'text-sun' },
  { from: 0, title: 'Thử lại nhé', band: 'bg-rose-500/10', ring: 'text-rose-500' },
];

function Result({ grade }: { grade: Grade }) {
  const { score, covered, missing, wrong, better, remaining } = grade;
  const verdict = VERDICTS.find((item) => score >= item.from)!;
  return (
    <div className="mt-4 overflow-hidden rounded-3xl border border-line bg-bg shadow-xl shadow-black/5">
      <div
        className={`flex flex-col items-center gap-4 p-5 text-center sm:flex-row sm:text-left md:p-6 ${verdict.band}`}
      >
        <div className="relative grid h-24 w-24 shrink-0 place-items-center rounded-full bg-bg">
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
              className={verdict.ring}
            />
          </svg>
          <p className="font-display text-3xl font-extrabold">
            {score}
            <span className="text-sm text-muted">/10</span>
          </p>
        </div>
        <div>
          <h3 className="font-display text-xl font-extrabold">{verdict.title}</h3>
          <p className="mt-1 leading-relaxed">{better}</p>
        </div>
      </div>
      <div className="space-y-5 p-5 md:p-6">
        <Points title="Bạn nói đúng" items={covered} mark="✓" style="bg-emerald-500 text-white" />
        <Points title="Cần sửa" items={wrong} mark="✕" style="bg-rose-600 text-white" />
        <Points title="Bổ sung là tròn" items={missing} mark="+" style="bg-sun text-onsun" />
        <p className="border-t border-line pt-4 text-sm text-muted">
          Còn {remaining} lượt chấm. AI có thể chấm sai, hãy so với đáp án mẫu.{' '}
          {remaining === 0 && (
            <Link href="/phong-van/bang-gia" className="font-semibold text-accent underline">
              Xem gói VIP
            </Link>
          )}
        </p>
      </div>
    </div>
  );
}

function Points({ title, items, mark, style }: { title: string; items: string[]; mark: string; style: string }) {
  if (!items.length) return null;
  return (
    <div>
      <h4 className="text-sm font-semibold text-muted">{title}</h4>
      <ul className="mt-2 space-y-2">
        {items.map((item) => (
          <li key={item} className="flex items-start gap-3 rounded-2xl bg-card px-4 py-3">
            <span
              className={`grid h-6 w-6 shrink-0 place-items-center rounded-full text-xs font-bold ${style}`}
              aria-hidden="true"
            >
              {mark}
            </span>
            <span>{item}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function MicIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      className="h-8 w-8"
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
