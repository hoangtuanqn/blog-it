'use client';

import { useMutation } from '@tanstack/react-query';
import Link from 'next/link';
import { useState } from 'react';
import { gradeAnswer } from '@/api-requests/interview';
import { useDictation } from '@/hooks/useDictation';
import { useMe } from '@/hooks/useMe';
import { openLogin } from '@/lib/auth';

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

  return (
    <section className="mt-6 rounded-2xl border border-line p-5 md:p-6">
      <h2 className="font-display text-lg font-bold">Trả lời thử, AI chấm</h2>
      <label htmlFor="practice-answer" className="mt-1 block text-sm text-muted">
        Gõ hoặc nói câu trả lời của bạn, sửa lại chỗ máy nghe sai rồi gửi.
      </label>
      <textarea
        id="practice-answer"
        value={answer}
        onChange={(event) => setAnswer(event.target.value)}
        maxLength={ANSWER_MAX}
        rows={6}
        className="mt-3 w-full rounded-xl border border-line bg-bg p-3 text-base focus:border-accent"
      />
      <div className="mt-3 flex flex-wrap items-center gap-3">
        {dictation.supported && (
          <button
            type="button"
            aria-pressed={dictation.listening}
            onClick={dictation.toggle}
            className={`min-h-11 rounded-full border px-5 text-sm font-semibold transition ${dictation.listening ? 'border-rose-500 bg-rose-500 text-white' : 'border-line hover:border-accent'}`}
          >
            {dictation.listening ? 'Dừng nghe' : 'Nói câu trả lời'}
          </button>
        )}
        <button
          type="button"
          onClick={submit}
          disabled={me === undefined || tooShort || grading.isPending}
          className="min-h-11 rounded-full bg-accent px-7 font-semibold text-onacc transition hover:opacity-90 disabled:opacity-50"
        >
          {grading.isPending ? 'Đang chấm...' : 'Chấm câu trả lời'}
        </button>
        {tooShort && <span className="text-sm text-muted">Cần ít nhất {ANSWER_MIN} ký tự.</span>}
      </div>
      {!dictation.supported && (
        <p className="mt-2 text-sm text-muted">Trình duyệt này chưa hỗ trợ nói, bạn gõ câu trả lời nhé.</p>
      )}
      {(dictation.error || grading.isError) && (
        <p role="alert" className="mt-3 text-sm text-rose-600">
          {dictation.error || grading.error?.message}
        </p>
      )}

      <div aria-live="polite">
        {grade && (
          <div className="mt-6 space-y-4 border-t border-line pt-5">
            <p className="font-display text-3xl font-extrabold">
              {grade.score}
              <span className="text-lg text-muted">/10</span>
            </p>
            <Points title="Ý bạn đã nêu" items={grade.covered} tone="border-emerald-500" />
            <Points title="Ý còn thiếu" items={grade.missing} tone="border-sky-500" />
            <Points title="Chỗ nói sai" items={grade.wrong} tone="border-rose-500" />
            <p>{grade.better}</p>
            <p className="text-sm text-muted">
              Còn {grade.remaining} lượt chấm. AI có thể chấm sai, hãy so với đáp án mẫu.{' '}
              {grade.remaining === 0 && (
                <Link href="/phong-van/bang-gia" className="font-semibold text-accent underline">
                  Xem gói VIP
                </Link>
              )}
            </p>
          </div>
        )}
      </div>
    </section>
  );
}

function Points({ title, items, tone }: { title: string; items: string[]; tone: string }) {
  if (!items.length) return null;
  return (
    <div className={`border-l-4 pl-4 ${tone}`}>
      <h3 className="font-semibold">{title}</h3>
      <ul className="mt-1 list-disc pl-5">
        {items.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    </div>
  );
}
