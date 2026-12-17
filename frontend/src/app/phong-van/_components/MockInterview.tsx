'use client';

import { useMutation } from '@tanstack/react-query';
import Link from 'next/link';
import { LuLogIn, LuRotateCcw, LuVolume2, LuX } from 'react-icons/lu';
import { useEffect, useRef, useState } from 'react';
import { gradeAnswer, introUrl, startMock, warmVoice } from '@/api-requests/interview';
import { INTRO } from '@/config/constants';
import { useMe } from '@/hooks/useMe';
import { unlockSpeech, useSpeech } from '@/hooks/useSpeech';
import { openLogin } from '@/lib/auth';
import type { Grade, MockQuestion } from '@/lib/interview';
import { reaction, say } from '@/lib/mascot';
import { ANSWER_MIN } from './AnswerBox';
import { Confetti } from './Confetti';
import { Credit } from './Credit';
import { GradeResult } from './GradeResult';
import { InterviewRoom } from './InterviewRoom';
import { Interviewer } from './Interviewer';
import { SetPicker, type SetOption } from './SetPicker';
import { VipNote } from './VipNote';
import { LevelBadge, PASS_SCORE, ScoreRing } from './ui';

/** Undefined là đang chấm, null là bỏ qua, chuỗi là lỗi. */
type Outcome = Omit<Grade, 'remaining'> | string | null | undefined;

type Props = { sets: SetOption[]; levels: string[]; cloudVoice: boolean; cloudText: boolean };

export function MockInterview({ sets, levels, cloudVoice, cloudText }: Props) {
  const me = useMe();
  const [choice, setChoice] = useState(0);
  const [level, setLevel] = useState('');
  const [count, setCount] = useState(8);
  // 0 phút là không giới hạn thời gian
  const [minutes, setMinutes] = useState(0);
  const [deadline, setDeadline] = useState(0);
  const [questions, setQuestions] = useState<MockQuestion[]>([]);
  const [index, setIndex] = useState(0);
  const [muted, setMuted] = useState(false);
  const { hasVoice, voices, chosen, choose, speak } = useSpeech();
  const [outcomes, setOutcomes] = useState<Outcome[]>([]);
  const texts = useRef<string[]>([]);
  // máy chủ mỗi lúc chỉ chấm một câu cho một người, nên các câu xếp hàng
  const queue = useRef(Promise.resolve());

  const start = useMutation({
    mutationFn: () => startMock({ topic: sets[choice].topic, set: sets[choice].set, level }),
    onSuccess: (all) => {
      const items = all.slice(0, count);
      setDeadline(minutes && Date.now() + minutes * 60_000);
      setQuestions(items);
      if (cloudVoice) warmVoice(items[0].id);
      setIndex(0);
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
  const next = (text: string, timeUp: boolean) => {
    texts.current[index] = text;
    if (text.length >= ANSWER_MIN) grade(index, questions[index].id, text);
    else record(index, null);
    setIndex(index + 1);
    // hết giờ thì các câu chưa hỏi không tính vào điểm
    if (timeUp) {
      setQuestions((old) => old.slice(0, index + 1));
      setOutcomes((old) => old.slice(0, index + 1));
    }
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
    return (
      <InterviewRoom
        key={question.id}
        question={question}
        index={index}
        total={questions.length}
        muted={muted}
        cloudVoice={cloudVoice}
        cloudText={cloudText}
        deadline={deadline}
        nextId={questions[index + 1]?.id}
        onMute={() => setMuted(!muted)}
        onDone={next}
      />
    );
  }

  if (questions.length > 0) {
    const pending = outcomes.filter((outcome) => outcome === undefined).length;
    if (pending) {
      return (
        <section className="grid min-h-dvh place-content-center px-4">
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
      <div className="mx-auto max-w-3xl px-4 pb-10">
        {average >= PASS_SCORE && <Confetti />}
        <section className="py-8 text-center">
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
            className="mt-6 inline-flex min-h-12 items-center gap-2 rounded-full bg-sun px-8 font-bold text-onsun hover:opacity-90"
          >
            <LuRotateCcw aria-hidden="true" />
            Phỏng vấn lại
          </button>
          <Link
            href="/phong-van"
            aria-label="Thoát"
            title="Thoát"
            className="mx-auto mt-3 grid h-11 w-11 place-items-center rounded-full border border-white/20 text-lg text-white/80 hover:border-sun hover:text-white"
          >
            <LuX aria-hidden="true" />
          </Link>
          <Credit />
        </section>
        <ul className="space-y-3 rounded-3xl bg-bg p-3 text-fg">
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
    <section className="mx-auto flex min-h-dvh max-w-3xl flex-col items-center justify-center px-4 py-8 text-center">
      <Link
        href="/phong-van"
        aria-label="Thoát"
        title="Thoát"
        className="absolute left-4 top-3 grid h-11 w-11 place-items-center rounded-full border border-white/20 text-lg text-white/80 hover:border-sun hover:text-white"
      >
        <LuX aria-hidden="true" />
      </Link>
      <Interviewer big mood="idle" line="Mình hỏi, bạn trả lời. Sai hay thiếu mình nói thẳng, như phỏng vấn thật." />
      <h1 className="mt-6 font-display text-4xl font-extrabold tracking-tight md:text-5xl">
        Phỏng vấn thử với <span className="scribble text-sun">Tech Lead</span>
      </h1>
      <p className="mx-auto mt-4 max-w-md text-white/75">
        Nói chuyện bằng giọng thật, không xem trước đề, đeo tai nghe thì tốt nhất. Hết buổi mới biết điểm.
      </p>
      {allowed && (
        <button
          type="button"
          onClick={() => {
            unlockSpeech();
            speak(INTRO, false, cloudVoice && allowed ? introUrl() : undefined);
          }}
          aria-label="Nghe thử giọng phỏng vấn"
          title="Nghe thử giọng phỏng vấn"
          className="mt-3 grid h-11 w-11 place-items-center rounded-full border border-sun/60 text-lg text-sun hover:bg-white/10"
        >
          <LuVolume2 aria-hidden="true" />
        </button>
      )}
      {!cloudVoice && voices.length > 1 && (
        <label className="w-full max-w-md text-left text-sm font-semibold">
          Giọng đọc
          <select value={chosen} onChange={(event) => choose(event.target.value)} className={field}>
            <option value="">Tự chọn giọng tốt nhất</option>
            {voices.map((name) => (
              <option key={name}>{name}</option>
            ))}
          </select>
        </label>
      )}
      {!cloudVoice && !hasVoice && (
        <p className="max-w-md text-sm text-white/70">
          Trình duyệt này không có giọng đọc tiếng Việt, lời thoại sẽ chỉ hiện chữ. Mở bằng Microsoft Edge để nghe.
        </p>
      )}
      <div className="mt-4 w-full max-w-md text-left">
        <p className="mb-1 text-sm font-semibold">Đề</p>
        <SetPicker sets={sets} value={choice} onChange={setChoice} />
        <Choices
          label="Cấp độ"
          value={level}
          onChange={setLevel}
          options={[['', 'Mọi cấp độ'], ...levels.map((name): [string, string] => [name, name])]}
        />
        <Choices
          label="Số câu"
          value={count}
          onChange={setCount}
          options={[3, 5, 8].map((n): [number, string] => [n, `${n} câu`])}
        />
        <Choices
          label="Thời gian cả buổi"
          value={minutes}
          onChange={setMinutes}
          options={[0, 10, 20, 30].map((n): [number, string] => [n, n ? `${n} phút` : 'Không giới hạn'])}
        />
      </div>
      {me && !allowed && <VipNote className="mt-5" to="phỏng vấn thử" />}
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
          onClick={() => {
            if (!me) return openLogin();
            unlockSpeech();
            start.mutate();
          }}
          disabled={me === undefined || start.isPending || !sets.length}
          className="mt-6 min-h-14 rounded-full bg-sun px-10 text-lg font-extrabold text-onsun shadow-lg shadow-sun/30 transition hover:scale-105 disabled:opacity-50"
        >
          <LuLogIn className="mr-2 inline align-[-3px]" aria-hidden="true" />
          {start.isPending ? 'Đang chọn câu...' : me ? 'Vào phòng phỏng vấn' : 'Đăng nhập để bắt đầu'}
        </button>
      )}
      {start.isError && (
        <p role="alert" className="mt-4 text-sm font-semibold text-sun">
          {start.error.message}
        </p>
      )}
      <Credit />
    </section>
  );
}

/** Hàng nút chọn một trong vài giá trị. */
function Choices<T extends string | number>(props: {
  label: string;
  value: T;
  options: [T, string][];
  onChange: (value: T) => void;
}) {
  return (
    <div role="group" aria-label={props.label} className="mt-3">
      <p className="mb-1 text-sm font-semibold">{props.label}</p>
      <div className="flex flex-wrap gap-2">
        {props.options.map(([value, text]) => (
          <button
            key={value}
            type="button"
            onClick={() => props.onChange(value)}
            aria-pressed={props.value === value}
            className="min-h-11 rounded-full border border-white/20 px-4 text-sm font-semibold transition first-letter:uppercase hover:border-sun aria-pressed:border-sun aria-pressed:bg-sun aria-pressed:text-onsun"
          >
            {text}
          </button>
        ))}
      </div>
    </div>
  );
}
