'use client';

import { useMutation } from '@tanstack/react-query';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { gradeAnswer, startMock } from '@/api-requests/interview';
import { useMe } from '@/hooks/useMe';
import { openLogin } from '@/lib/auth';
import type { Grade, MockQuestion } from '@/lib/interview';
import { reaction, say } from '@/lib/mascot';
import { ANSWER_MIN, AnswerBox } from './AnswerBox';
import { Confetti } from './Confetti';
import { Countdown } from './Countdown';
import { GradeResult } from './GradeResult';
import { Interviewer } from './Interviewer';
import { LevelBadge, PASS_SCORE, ScoreRing } from './ui';

const SECONDS = 120;

type SetOption = { topic: string; set: string; name: string };
/** Undefined là đang chấm, null là bỏ qua, chuỗi là lỗi. */
type Outcome = Omit<Grade, 'remaining'> | string | null | undefined;

export function MockInterview({ sets, levels }: { sets: SetOption[]; levels: string[] }) {
  const me = useMe();
  const [choice, setChoice] = useState(0);
  const [level, setLevel] = useState('');
  const [questions, setQuestions] = useState<MockQuestion[]>([]);
  const [index, setIndex] = useState(0);
  const [answer, setAnswer] = useState('');
  const [listening, setListening] = useState(false);
  const [outcomes, setOutcomes] = useState<Outcome[]>([]);
  const texts = useRef<string[]>([]);
  // máy chủ mỗi lúc chỉ chấm một câu cho một người, nên các câu xếp hàng
  const queue = useRef(Promise.resolve());

  const start = useMutation({
    mutationFn: () => startMock({ topic: sets[choice].topic, set: sets[choice].set, level }),
    onSuccess: (items) => {
      setQuestions(items);
      setIndex(0);
      setAnswer('');
      setOutcomes(Array(items.length).fill(undefined));
    },
  });

  const record = (position: number, outcome: Outcome) =>
    setOutcomes((old) => old.map((other, i) => (i === position ? outcome : other)));

  const grade = (position: number, id: number, text: string) => {
    record(position, undefined);
    queue.current = queue.current.then(() =>
      gradeAnswer(id, text).then(
        (result) => record(position, result),
        (error: Error) => record(position, error.message),
      ),
    );
  };

  // quá ngắn để chấm thì coi như bỏ qua
  const next = (text: string) => {
    texts.current[index] = text;
    if (text.length >= ANSWER_MIN) grade(index, questions[index].id, text);
    else record(index, null);
    setAnswer('');
    setListening(false);
    setIndex(index + 1);
    // màn tổng kết bắt đầu từ đầu trang, không phải chỗ đang cuộn
    scrollTo({ top: 0 });
  };

  const asking = index < questions.length;
  useEffect(() => {
    if (!asking) return;
    const warn = (event: BeforeUnloadEvent) => event.preventDefault();
    addEventListener('beforeunload', warn);
    return () => removeEventListener('beforeunload', warn);
  }, [asking]);

  if (asking) {
    const question = questions[index];
    const state = listening ? 'listening' : 'idle';
    return (
      <section className="stage rounded-[2rem] px-4 py-6 md:px-8 md:py-8">
        <div className="flex items-center gap-4">
          <ol className="flex flex-1 gap-1.5" aria-label={`Câu ${index + 1} trên ${questions.length}`}>
            {questions.map((item, i) => (
              <li
                key={item.id}
                className={`h-2 flex-1 rounded-full ${i < index ? 'bg-sun' : i === index ? 'bg-white' : 'bg-white/20'}`}
              />
            ))}
          </ol>
          <Countdown key={question.id} seconds={SECONDS} onExpire={() => next(answer.trim())} />
        </div>
        <div className="mt-4">
          <Interviewer big mood={state} line={say(state, index)} />
        </div>
        <h1
          key={question.id}
          className="mx-auto mt-6 max-w-2xl text-center font-display text-2xl font-extrabold leading-snug text-pretty motion-safe:animate-[reveal_.4s_ease-out] md:text-3xl"
        >
          {question.title}
        </h1>
        <div className="mx-auto mt-4 max-w-2xl">
          <AnswerBox
            key={question.id}
            value={answer}
            onChange={setAnswer}
            onListening={setListening}
            onSubmit={() => next(answer.trim())}
            submitLabel={index === questions.length - 1 ? 'Nộp bài' : 'Câu tiếp'}
            disabled={answer.trim().length < ANSWER_MIN}
          />
          <button
            type="button"
            onClick={() => next('')}
            className="mx-auto mt-3 block min-h-11 px-4 text-sm font-semibold text-white/70 hover:text-white"
          >
            Bỏ qua câu này
          </button>
        </div>
      </section>
    );
  }

  if (questions.length > 0) {
    const pending = outcomes.filter((outcome) => outcome === undefined).length;
    if (pending) {
      return (
        <section className="stage rounded-[2rem] px-4 py-14">
          <Interviewer big mood="thinking" line={`Còn ${pending} câu nữa. ${say('thinking', pending)}`} />
        </section>
      );
    }
    // bỏ qua tính 0 điểm, lỗi chấm thì không tính
    const scored = outcomes.flatMap((outcome) =>
      outcome === null ? [0] : typeof outcome === 'object' ? [outcome.score] : [],
    );
    const total = scored.reduce((sum, score) => sum + score, 0);
    const average = scored.length ? Math.round((total / scored.length) * 10) / 10 : 0;
    const { mood, kind } = reaction(average);
    return (
      <div>
        {average >= PASS_SCORE && <Confetti />}
        <section className="stage rounded-[2rem] px-4 py-8 text-center">
          <Interviewer big mood={mood} line={say(kind, questions[0].id)} />
          <p className="mt-6 font-display text-7xl font-extrabold text-sun motion-safe:animate-[pop_.6s_ease-out]">
            {average.toLocaleString('vi-VN')}
            <span className="text-2xl text-white/60">/10</span>
          </p>
          <p className="mt-2 text-white/75">
            Đạt {scored.filter((score) => score >= PASS_SCORE).length} trên {questions.length} câu
          </p>
          <button
            type="button"
            onClick={() => {
              setQuestions([]);
              setIndex(0);
            }}
            className="mt-6 min-h-12 rounded-full bg-sun px-8 font-bold text-onsun hover:opacity-90"
          >
            Phỏng vấn lại
          </button>
        </section>
        <ul className="mt-6 space-y-3">
          {questions.map((question, i) => {
            const outcome = outcomes[i];
            return (
              <li key={question.id} className="rounded-2xl border border-line px-4 py-2">
                <details>
                  <summary className="flex min-h-12 cursor-pointer items-center gap-3">
                    <ScoreRing score={typeof outcome === 'object' && outcome ? outcome.score : 0} />
                    <span className="min-w-0 flex-1 font-medium">{question.title}</span>
                    <LevelBadge level={question.level} />
                  </summary>
                  {typeof outcome === 'string' ? (
                    <p className="mt-3 text-sm text-rose-600">
                      Chưa chấm được: {outcome}{' '}
                      <button
                        type="button"
                        onClick={() => grade(i, question.id, texts.current[i])}
                        className="font-semibold text-accent underline"
                      >
                        Chấm lại
                      </button>
                    </p>
                  ) : outcome ? (
                    <GradeResult grade={outcome} quiet />
                  ) : (
                    <p className="mt-3 text-sm text-muted">Bạn bỏ qua câu này.</p>
                  )}
                  <Link
                    href={`/phong-van/${question.path}`}
                    className="mt-3 inline-block py-2 text-sm font-semibold text-accent underline"
                  >
                    Xem đáp án và trả lời lại
                  </Link>
                </details>
              </li>
            );
          })}
        </ul>
      </div>
    );
  }

  const allowed = Boolean(me?.vip || me?.isAdmin);
  const field =
    'mt-1 min-h-12 w-full rounded-xl border border-white/20 bg-white/10 px-4 text-white [&_option]:text-black';
  return (
    <section className="stage rounded-[2rem] px-4 py-8 text-center md:px-8">
      <Interviewer big mood="idle" line="Tám câu, mỗi câu hai phút. Sếp không nhắc bài đâu." />
      <h1 className="mt-6 font-display text-4xl font-extrabold tracking-tight md:text-5xl">
        Phỏng vấn thử với <span className="scribble text-sun">Sếp Mướp</span>
      </h1>
      <p className="mx-auto mt-4 max-w-md text-white/75">Trả lời bằng miệng như thật. Hết buổi mới biết điểm.</p>
      <div className="mx-auto mt-6 grid max-w-md gap-3 text-left sm:grid-cols-2">
        <label className="text-sm font-semibold">
          Đề
          <select value={choice} onChange={(event) => setChoice(Number(event.target.value))} className={field}>
            {sets.map((set, i) => (
              <option key={`${set.topic}/${set.set}`} value={i}>
                {set.name}
              </option>
            ))}
          </select>
        </label>
        <label className="text-sm font-semibold">
          Cấp độ
          <select value={level} onChange={(event) => setLevel(event.target.value)} className={field}>
            <option value="">Trộn mọi cấp độ</option>
            {levels.map((name) => (
              <option key={name}>{name}</option>
            ))}
          </select>
        </label>
      </div>
      {me && !allowed ? (
        <Link
          href="/phong-van/bang-gia"
          className="mt-6 inline-flex min-h-14 items-center rounded-full bg-sun px-10 text-lg font-extrabold text-onsun hover:opacity-90"
        >
          Mở khóa với VIP
        </Link>
      ) : (
        <button
          type="button"
          onClick={() => (me ? start.mutate() : openLogin())}
          disabled={me === undefined || start.isPending || !sets.length}
          className="mt-6 min-h-14 rounded-full bg-sun px-10 text-lg font-extrabold text-onsun shadow-lg shadow-sun/30 transition hover:scale-105 disabled:opacity-50"
        >
          {start.isPending ? 'Đang chọn câu...' : me ? 'Vào phòng phỏng vấn' : 'Đăng nhập để bắt đầu'}
        </button>
      )}
      {start.isError && (
        <p role="alert" className="mt-4 text-sm font-semibold text-sun">
          {start.error.message}
        </p>
      )}
    </section>
  );
}
