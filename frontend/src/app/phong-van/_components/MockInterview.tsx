'use client';

import { useMutation } from '@tanstack/react-query';
import Link from 'next/link';
import { AuthButton } from '@/components/layout/AuthButton';
import { LuArrowLeft, LuLogIn, LuRotateCcw, LuVolume2, LuX } from 'react-icons/lu';
import { type FormEvent, useEffect, useRef, useState } from 'react';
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
import { ReportButton, ReviewForm } from './Feedback';
import { GradeResult } from './GradeResult';
import { InterviewRoom } from './InterviewRoom';
import { Interviewer } from './Interviewer';
import { SetPicker, type SetOption } from './SetPicker';
import { VipNote } from './VipNote';
import { VoiceOrb } from './VoiceOrb';
import { LevelBadge, PASS_SCORE, ScoreRing } from './ui';

/** Undefined là đang chấm, null là bỏ qua, chuỗi là lỗi. */
type Outcome = Omit<Grade, 'remaining'> | string | null | undefined;

type Props = {
  sets: SetOption[];
  levels: string[];
  cloudVoice: boolean;
  cloudText: boolean;
  /** Ngày miễn phí cuối cùng; null là chỉ VIP mới vào được. */
  freeDay: string | null;
  freeQuota: number;
};

export function MockInterview({ sets, levels, cloudVoice, cloudText, freeDay, freeQuota }: Props) {
  const me = useMe();
  const [choice, setChoice] = useState(0);
  const [level, setLevel] = useState('');
  const [count, setCount] = useState(8);
  // 0 phút là không giới hạn thời gian
  const [minutes, setMinutes] = useState(0);
  const [deadline, setDeadline] = useState(0);
  // gom đánh giá và báo lỗi của cùng một buổi
  const [session, setSession] = useState({ sessionId: '', label: '' });
  const [questions, setQuestions] = useState<MockQuestion[]>([]);
  const [index, setIndex] = useState(0);
  const [muted, setMuted] = useState(false);
  const { hasVoice, voices, chosen, choose, speak } = useSpeech();
  const [outcomes, setOutcomes] = useState<Outcome[]>([]);
  const [texts, setTexts] = useState<string[]>([]);
  // máy chủ mỗi lúc chỉ chấm một câu cho một người, nên các câu xếp hàng
  const queue = useRef(Promise.resolve());

  const start = useMutation({
    mutationFn: () => startMock({ topic: sets[choice].topic, set: sets[choice].set, level }),
    onSuccess: (all) => {
      const items = all.slice(0, count);
      const label = [sets[choice].name, level, `${items.length} câu`].filter(Boolean).join(' · ');
      setSession({ sessionId: crypto.randomUUID(), label });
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
    setTexts((old) => Object.assign([...old], { [position]: text }));
    queue.current = queue.current.then(() =>
      gradeAnswer(id, text).then(
        (result) => record(position, result),
        (error: Error) => record(position, error.message),
      ),
    );
  };

  // quá ngắn để chấm thì coi như bỏ qua
  const next = (text: string, timeUp: boolean) => {
    setTexts((old) => Object.assign([...old], { [index]: text }));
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

  const regrade = (event: FormEvent<HTMLFormElement>, position: number) => {
    event.preventDefault();
    const text = String(new FormData(event.currentTarget).get('heard')).trim();
    if (text.length >= ANSWER_MIN) grade(position, questions[position].id, text);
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
        session={session}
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
        <ReviewForm {...session} score={average} />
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
                    <p className="mt-3 text-sm text-rose-700 dark:text-rose-400">Chưa chấm được: {outcome}</p>
                  ) : outcome ? (
                    <GradeResult grade={outcome} quiet />
                  ) : (
                    <p className="mt-3 text-sm text-muted">Bạn bỏ qua câu này.</p>
                  )}
                  {texts[i] && (
                    <form onSubmit={(event) => regrade(event, i)} className="mt-3">
                      <label className="block text-sm font-semibold">
                        Mình nghe được (chép sai chỗ nào thì sửa chỗ đó)
                        <textarea
                          name="heard"
                          defaultValue={texts[i]}
                          required
                          minLength={ANSWER_MIN}
                          maxLength={4000}
                          className="mt-1 block min-h-24 w-full rounded-xl border border-field bg-transparent px-3 py-2 font-normal [field-sizing:content] focus:border-accent"
                        />
                      </label>
                      <button type="submit" className="min-h-11 text-sm font-semibold text-accent underline">
                        Chấm lại (tốn 1 lượt)
                      </button>
                    </form>
                  )}
                  <div className="mt-3 flex flex-wrap items-center justify-between gap-x-4">
                    <Link
                      href={`/phong-van/${question.path}`}
                      className="inline-block py-2 text-sm font-semibold text-accent underline"
                    >
                      Xem đáp án và trả lời lại
                    </Link>
                    <ReportButton
                      {...session}
                      questionId={question.id}
                      className="min-h-11 text-sm text-muted underline hover:text-fg"
                    >
                      Báo lỗi câu này
                    </ReportButton>
                  </div>
                </details>
              </li>
            );
          })}
        </ul>
      </div>
    );
  }

  const vip = Boolean(me?.vip || me?.isAdmin);
  const allowed = vip || Boolean(freeDay);
  return (
    <section className="mx-auto flex min-h-dvh max-w-xl flex-col items-center justify-center px-5 py-14 text-center sm:py-6">
      {me === null && <AuthButton headless />}
      <Link
        href="/phong-van"
        className="fixed left-4 top-3 z-10 flex min-h-11 items-center gap-2 text-sm font-semibold text-white/70 hover:text-white"
      >
        <LuArrowLeft aria-hidden="true" />
        Quay lại
      </Link>

      <VoiceOrb mode="listening" level={0} className="h-28 w-28 sm:h-20 sm:w-20" />
      <h1 className="mt-5 font-display text-4xl font-extrabold tracking-tight text-balance sm:whitespace-nowrap lg:text-5xl">
        Phỏng vấn thử với <span className="scribble text-sun">Tech Lead</span>
      </h1>
      <p className="mt-3 max-w-md text-white/75 sm:max-w-none sm:text-sm">
        Nói chuyện bằng giọng thật, trả lời bí là bị cà khịa. Đeo tai nghe thì tốt nhất, hết buổi mới biết điểm.
      </p>
      {freeDay && !vip && (
        <p className="mt-3 rounded-full border border-sun bg-sun/15 px-4 py-2 text-sm font-semibold">
          Miễn phí đến hết {freeDay} · {freeQuota} lượt chấm mỗi 30 ngày
        </p>
      )}
      {allowed && (
        <button
          type="button"
          onClick={() => {
            unlockSpeech();
            speak(INTRO, false, cloudVoice ? introUrl() : undefined);
          }}
          className="mt-1 flex min-h-11 items-center gap-2 text-sm font-semibold text-sun hover:underline"
        >
          <LuVolume2 aria-hidden="true" />
          Nghe Tech Lead dằn mặt trước
        </button>
      )}

      <div className="mt-3 w-full text-left">
        <SetPicker sets={sets} value={choice} onChange={setChoice} />
        <Choices
          label="Cấp độ"
          value={level}
          onChange={setLevel}
          options={[['', 'Tất cả'], ...levels.map((name): [string, string] => [name, name])]}
        />
        <Choices
          label="Số câu"
          value={count}
          onChange={setCount}
          options={[3, 5, 8].map((n): [number, string] => [n, `${n} câu`])}
        />
        <Choices
          label="Thời gian"
          value={minutes}
          onChange={setMinutes}
          options={[0, 10, 20, 30].map((n): [number, string] => [n, n ? `${n} phút` : 'Thoải mái'])}
        />
        {!cloudVoice && voices.length > 1 && (
          <label className="mt-5 block text-sm text-white/60">
            Giọng đọc
            <select
              value={chosen}
              onChange={(event) => choose(event.target.value)}
              className="mt-2 min-h-12 w-full border-b border-white/15 bg-transparent text-white [&_option]:text-black"
            >
              <option value="">Tự chọn giọng tốt nhất</option>
              {voices.map((name) => (
                <option key={name}>{name}</option>
              ))}
            </select>
          </label>
        )}
        {!cloudVoice && !hasVoice && (
          <p className="mt-4 text-sm text-white/70">
            Trình duyệt này không có giọng đọc tiếng Việt, lời thoại sẽ chỉ hiện chữ. Mở bằng Microsoft Edge để nghe.
          </p>
        )}
        {me && !allowed && <VipNote className="mt-5" to="phỏng vấn thử" />}
        {me && !allowed ? (
          <Link
            href="/phong-van/bang-gia"
            className="mx-auto mt-8 flex min-h-14 w-fit items-center rounded-full bg-sun px-10 text-lg font-extrabold text-onsun hover:opacity-90"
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
            className="mx-auto mt-5 flex min-h-14 items-center gap-2 rounded-full bg-sun px-10 text-lg font-extrabold text-onsun transition hover:opacity-90 disabled:opacity-50"
          >
            <LuLogIn aria-hidden="true" />
            {start.isPending ? 'Đang chọn câu...' : me ? 'Vào phòng phỏng vấn' : 'Đăng nhập để bắt đầu'}
          </button>
        )}
        {start.isError && (
          <p role="alert" className="mt-3 text-center text-sm font-semibold text-sun">
            {start.error.message}
          </p>
        )}
      </div>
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
    <div
      role="group"
      aria-label={props.label}
      className="border-b border-white/15 py-2 text-left sm:flex sm:items-center"
    >
      <p className="mb-2 text-sm text-white/60 sm:mb-0 sm:w-24 sm:shrink-0">{props.label}</p>
      <div className="flex flex-1 flex-wrap gap-1.5 sm:gap-2">
        {props.options.map(([value, text]) => (
          <button
            key={value}
            type="button"
            onClick={() => props.onChange(value)}
            aria-pressed={props.value === value}
            className="min-h-11 flex-1 rounded-full border border-white/20 px-2 text-[0.8125rem] sm:px-3 sm:text-sm whitespace-nowrap text-white/80 transition hover:border-sun hover:text-white aria-pressed:border-sun aria-pressed:font-bold aria-pressed:text-sun"
          >
            {text}
          </button>
        ))}
      </div>
    </div>
  );
}
