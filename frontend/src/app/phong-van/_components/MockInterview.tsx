'use client';

import { useMutation } from '@tanstack/react-query';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { gradeAnswer, introUrl, startMock, warmVoice } from '@/api-requests/interview';
import { INTRO } from '@/config/constants';
import { useCamera } from '@/hooks/useCamera';
import { useMe } from '@/hooks/useMe';
import { useRecorder } from '@/hooks/useRecorder';
import { unlockSpeech, useSpeech } from '@/hooks/useSpeech';
import { openLogin } from '@/lib/auth';
import type { Grade, MockQuestion } from '@/lib/interview';
import { reaction, say } from '@/lib/mascot';
import { ANSWER_MIN } from './AnswerBox';
import { Icon, LevelBars, Office, RoundButton, SelfView } from './CallParts';
import { Confetti } from './Confetti';
import { GradeResult } from './GradeResult';
import { InterviewRoom } from './InterviewRoom';
import { Interviewer } from './Interviewer';
import { Mascot } from './Mascot';
import { LevelBadge, PASS_SCORE, ScoreRing } from './ui';

// phòng chờ chỉ đo âm lượng, không tự dừng
const SILENCE_TEST_MS = 60_000;

type SetOption = { topic: string; set: string; name: string };
/** Undefined là đang chấm, null là bỏ qua, chuỗi là lỗi. */
type Outcome = Omit<Grade, 'remaining'> | string | null | undefined;

type Props = { sets: SetOption[]; levels: string[]; cloudVoice: boolean; cloudText: boolean };

export function MockInterview({ sets, levels, cloudVoice, cloudText }: Props) {
  const me = useMe();
  const camera = useCamera();
  const mic = useRecorder(SILENCE_TEST_MS, () => {});
  const [startedAt, setStartedAt] = useState(0);
  const [choice, setChoice] = useState(0);
  const [level, setLevel] = useState('');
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
    onSuccess: (items) => {
      setQuestions(items);
      setStartedAt(Date.now());
      void mic.stop();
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
  const next = (text: string) => {
    texts.current[index] = text;
    if (text.length >= ANSWER_MIN) grade(index, questions[index].id, text);
    else record(index, null);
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
    return (
      <InterviewRoom
        key={question.id}
        question={question}
        index={index}
        total={questions.length}
        muted={muted}
        cloudVoice={cloudVoice}
        cloudText={cloudText}
        camera={camera}
        startedAt={startedAt}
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
            className="mt-6 min-h-12 rounded-full bg-sun px-8 font-bold text-onsun hover:opacity-90"
          >
            Phỏng vấn lại
          </button>
          <Link
            href="/phong-van"
            className="mx-auto mt-3 block w-fit py-2 text-sm font-semibold text-white/70 underline"
          >
            Thoát
          </Link>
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
    <div className="mx-auto flex min-h-dvh max-w-5xl flex-col px-4 pb-8">
      <Link href="/phong-van" className="w-fit py-3 text-sm font-semibold text-white/70 hover:text-white">
        Thoát
      </Link>
      <h1 className="font-display text-3xl font-extrabold tracking-tight text-pretty md:text-4xl">
        Phỏng vấn thử với <span className="scribble text-sun">Tech Lead</span>
      </h1>
      <p className="mt-3 max-w-xl text-white/75">
        Tối đa tám câu, như một buổi gọi video. Bạn trả lời bằng miệng, chỗ nào chưa rõ sẽ được hỏi sâu thêm. Hết buổi
        mới biết điểm.
      </p>
      <div className="mt-6 grid flex-1 content-start gap-5 md:grid-cols-[3fr_2fr]">
        <section aria-label="Thử thiết bị">
          <div className="relative aspect-video overflow-hidden rounded-3xl border border-white/15">
            <SelfView stream={camera.stream} />
            <div className="absolute inset-x-0 bottom-0 flex items-center justify-center gap-3 p-3">
              <RoundButton
                label={mic.recording ? 'Dừng thử micro' : 'Thử micro'}
                pressed={mic.recording}
                onClick={() => void (mic.recording ? mic.stop() : mic.start())}
              >
                <Icon name="mic" />
              </RoundButton>
              <RoundButton label={camera.on ? 'Tắt camera' : 'Bật camera'} pressed={camera.on} onClick={camera.toggle}>
                <Icon name={camera.on ? 'camera' : 'cameraOff'} />
              </RoundButton>
              {mic.recording && <LevelBars level={mic.level} />}
            </div>
          </div>
          <p role="status" className="mt-2 text-sm text-white/70">
            {mic.recording
              ? 'Nói thử một câu: vạch xanh nhảy là micro nghe được bạn.'
              : 'Bấm micro để thử. Nên đeo tai nghe để tiếng loa không lọt vào micro.'}
          </p>
          {(mic.error || camera.error) && (
            <p role="alert" className="mt-1 text-sm font-semibold text-sun">
              {mic.error || camera.error}
            </p>
          )}
          <p className="mt-2 text-xs text-white/60">
            Hình camera chỉ hiện trên máy bạn.{' '}
            {cloudText
              ? 'Đoạn ghi âm câu trả lời được gửi tới ElevenLabs để chép thành chữ.'
              : 'Giọng nói được trình duyệt chuyển thành chữ.'}
          </p>
        </section>
        <section className="rounded-3xl border border-white/15 bg-black/25 p-4">
          <div className="flex items-center gap-3">
            <div className="relative h-20 w-24 shrink-0 overflow-hidden rounded-2xl">
              <Office />
              <Mascot mood="idle" className="absolute inset-x-0 bottom-0 mx-auto h-20 w-20" />
            </div>
            <div>
              <p className="font-bold">Tech Lead đang đợi bạn</p>
              <button
                type="button"
                onClick={() => {
                  unlockSpeech();
                  speak(INTRO, false, cloudVoice && allowed ? introUrl() : undefined);
                }}
                className="min-h-11 text-sm font-semibold text-sun underline"
              >
                Nghe lời chào
              </button>
              <p className="text-xs text-white/60">Giọng đọc được tạo bằng AI.</p>
            </div>
          </div>
          {!cloudVoice && voices.length > 1 && (
            <label className="w-full text-left text-sm font-semibold">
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
            <p className="text-sm text-white/70">
              Trình duyệt này không có giọng đọc tiếng Việt, lời thoại sẽ chỉ hiện chữ. Mở bằng Microsoft Edge để nghe.
            </p>
          )}
          <div className="mt-4 grid gap-3">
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
              className="mt-5 inline-flex w-full justify-center min-h-14 items-center rounded-full bg-sun px-10 text-lg font-extrabold text-onsun hover:opacity-90"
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
              className="mt-5 min-h-14 w-full rounded-full bg-sun px-10 text-lg font-extrabold text-onsun shadow-lg shadow-sun/30 transition hover:scale-105 disabled:opacity-50"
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
      </div>
    </div>
  );
}
