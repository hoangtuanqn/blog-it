'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useState } from 'react';
import { gradeAnswer } from '@/api-requests/interview';
import { STORAGE_KEYS } from '@/config/constants';
import { useDictation } from '@/hooks/useDictation';
import { useMe } from '@/hooks/useMe';
import { useStorage } from '@/hooks/useStorage';
import { openLogin } from '@/lib/auth';
import { AttemptHistory } from './AttemptHistory';
import { Confetti } from './Confetti';
import type { Grade } from '@/lib/interview';

// khớp với giới hạn ở máy chủ
const ANSWER_MIN = 20;
const ANSWER_MAX = 4000;
const CELEBRATE_FROM = 8;

/** Trả lời bằng chữ hoặc giọng nói rồi để AI chấm. */
type Props = { id: number; best: number | null; gradesLeft: number | null };

export function AnswerPractice({ id, best, gradesLeft }: Props) {
  const me = useMe();
  const router = useRouter();
  const queries = useQueryClient();
  const draftKey = STORAGE_KEYS.draft(id);
  const [answer, setAnswer] = useStorage(draftKey, '');
  const [left, setLeft] = useState(gradesLeft);
  const [top, setTop] = useState(best);
  const dictation = useDictation((text) =>
    setAnswer(`${localStorage.getItem(draftKey) ?? ''} ${text}`.trim().slice(0, ANSWER_MAX)),
  );
  const grading = useMutation({
    mutationFn: () => gradeAnswer(id, answer.trim()),
    onSuccess: ({ score, remaining }) => {
      setTop((old) => Math.max(old ?? 0, score));
      setLeft(remaining);
      queries.invalidateQueries({ queryKey: ['attempts', id] });
      // vòng điểm ở danh sách bên trái do máy chủ dựng
      router.refresh();
    },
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
    <section className="mt-6">
      <div className="flex items-baseline justify-between gap-3 px-1">
        <h2 className="font-display text-lg font-bold">
          <label htmlFor="practice-answer">Trả lời thử</label>
        </h2>
        <p className="flex flex-wrap justify-end gap-x-4 text-sm text-muted">
          {left === 0 ? (
            <Link href="/phong-van/bang-gia" className="font-semibold text-accent underline">
              Hết lượt chấm, xem gói VIP
            </Link>
          ) : (
            left !== null && <span>Còn {left} lượt chấm</span>
          )}
          {top !== null && (
            <span>
              Cao nhất <span className="font-bold text-accent">{top}/10</span>
            </span>
          )}
        </p>
      </div>
      <div
        className={`mt-3 rounded-[1.75rem] border bg-bg shadow-lg transition ${dictation.listening ? 'border-rose-500 shadow-rose-500/15' : 'border-line shadow-black/5 focus-within:border-accent focus-within:shadow-xl focus-within:shadow-accent/15'}`}
      >
        <textarea
          id="practice-answer"
          value={answer}
          onChange={(event) => setAnswer(event.target.value)}
          maxLength={ANSWER_MAX}
          placeholder={
            dictation.supported ? 'Nói như đang ngồi trước người phỏng vấn, hoặc gõ vào đây' : 'Gõ câu trả lời của bạn'
          }
          // ô tự cao theo chữ; trình duyệt chưa hỗ trợ field-sizing thì giữ min-h
          className="block max-h-80 min-h-28 w-full resize-none bg-transparent px-5 pt-5 text-[1.05rem] leading-relaxed outline-none [field-sizing:content] placeholder:text-muted"
        />
        {dictation.interim && <p className="px-5 italic text-muted">{dictation.interim}</p>}
        <div className="flex items-center gap-3 p-3">
          {dictation.supported && (
            <button
              type="button"
              aria-pressed={dictation.listening}
              aria-label={dictation.listening ? 'Dừng nghe' : 'Nói câu trả lời'}
              onClick={dictation.toggle}
              className={`grid h-12 w-12 shrink-0 place-items-center rounded-full transition hover:scale-105 active:scale-95 ${dictation.listening ? 'bg-rose-600 text-white' : 'bg-sun text-onsun'}`}
            >
              {dictation.listening ? <span className="h-4 w-4 rounded-[4px] bg-current" /> : <MicIcon />}
            </button>
          )}
          {dictation.listening ? (
            <span className="flex items-center gap-1 text-rose-500">
              {WAVE.map((height, i) => (
                <span
                  key={i}
                  aria-hidden="true"
                  className={`w-1 rounded-full bg-current motion-safe:animate-pulse ${height}`}
                  style={{ animationDelay: `${i * 150}ms` }}
                />
              ))}
              <span className="sr-only">Đang nghe</span>
            </span>
          ) : (
            <span className="text-sm text-muted">{count > 0 && tooShort && `Thêm ${ANSWER_MIN - count} ký tự`}</span>
          )}
          <button
            type="button"
            onClick={submit}
            disabled={me === undefined || tooShort || left === 0 || grading.isPending}
            className="ml-auto min-h-12 rounded-full bg-accent px-7 font-semibold text-onacc transition hover:opacity-90 disabled:bg-card disabled:text-muted"
          >
            {grading.isPending ? 'Đang chấm...' : 'Chấm điểm'}
          </button>
        </div>
      </div>
      {(dictation.error || grading.isError) && (
        <p role="alert" className="mt-3 px-1 text-sm text-rose-600">
          {dictation.error || grading.error?.message}
        </p>
      )}
      <div aria-live="polite" className="px-1">
        {grade && !grading.isPending && <Result key={grading.submittedAt} grade={grade} />}
      </div>
      {me && <AttemptHistory id={id} />}
    </section>
  );
}

const WAVE = ['h-3', 'h-6', 'h-4', 'h-7', 'h-3', 'h-5'];

function Result({ grade }: { grade: Grade }) {
  const { score, covered, missing, wrong, better } = grade;
  const tone = score >= 7 ? 'text-emerald-500' : score >= 4 ? 'text-accent' : 'text-rose-500';
  const rows = [
    ...covered.map((text) => ({ text, label: 'Đúng', mark: '✓', color: 'text-emerald-500' })),
    ...wrong.map((text) => ({ text, label: 'Sai', mark: '✕', color: 'text-rose-500' })),
    ...missing.map((text) => ({ text, label: 'Còn thiếu', mark: '+', color: 'text-muted' })),
  ];
  return (
    <div className="mt-5">
      {score >= CELEBRATE_FROM && (
        <>
          <Confetti />
          <p className="mb-2 font-display text-xl font-extrabold text-emerald-500 motion-safe:animate-[pop_.5s_ease-out]">
            {score >= 9 ? 'Xuất sắc!' : 'Làm tốt lắm!'} 🎉
          </p>
        </>
      )}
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
