'use client';

import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { introUrl, talk, transcribe, voiceUrl, warmVoice } from '@/api-requests/interview';
import { ConfirmButton } from '@/components/ui/ConfirmButton';
import { INTRO } from '@/config/constants';
import type { useCamera } from '@/hooks/useCamera';
import { useDictation } from '@/hooks/useDictation';
import { useRecorder } from '@/hooks/useRecorder';
import { useSpeech } from '@/hooks/useSpeech';
import type { MockQuestion, Turn } from '@/lib/interview';
import { Dots, Icon, INTERVIEWER_PHOTO, LevelBars, RoundButton, SelfView, Speaking } from './CallParts';
import { Countdown } from './Countdown';

const SECONDS = 120;
// nói xong rồi im chừng này thì tự gửi, như nói chuyện thật
const SILENCE_MS = 6000;
const ANSWER_MAX = 1200;

const STATUS = {
  speaking: 'Đang nói',
  listening: 'Đang nghe bạn',
  thinking: 'Đang xem câu trả lời',
};

type Props = {
  question: MockQuestion;
  index: number;
  total: number;
  muted: boolean;
  /** Máy chủ tạo được giọng; không thì dùng giọng trình duyệt */
  cloudVoice: boolean;
  /** Máy chủ chép được lời từ file ghi âm; không thì nhận giọng bằng trình duyệt */
  cloudText: boolean;
  camera: ReturnType<typeof useCamera>;
  startedAt: number;
  nextId?: number;
  onMute: () => void;
  onDone: (answer: string) => void;
};

/** Đồng hồ buổi phỏng vấn, đếm từ lúc vào phòng. */
function Elapsed({ since }: { since: number }) {
  const [now, setNow] = useState(since);
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);
  const seconds = Math.max(0, Math.floor((now - since) / 1000));
  return (
    <span className="shrink-0 text-sm font-semibold tabular-nums text-white/70">
      {Math.floor(seconds / 60)}:{String(seconds % 60).padStart(2, '0')}
    </span>
  );
}

/** Một câu hỏi trong phòng phỏng vấn: người phỏng vấn đọc câu hỏi, nghe, đáp lại, có thể hỏi xoáy. */
export function InterviewRoom(props: Props) {
  const { question, index, total, muted, cloudVoice, cloudText, camera, nextId, onDone } = props;
  const router = useRouter();
  const { hasVoice, speak, cancel } = useSpeech();
  const [phase, setPhase] = useState<keyof typeof STATUS>('speaking');
  const [line, setLine] = useState('');
  const [answer, setAnswer] = useState('');
  const [heard, setHeard] = useState('');
  const [failure, setFailure] = useState('');
  const [typing, setTyping] = useState(false);
  const turns = useRef<Turn[]>([]);
  // đoạn ghi âm chưa chép được, giữ lại để bấm gửi lại chứ không mất câu trả lời
  const [unsent, setUnsent] = useState<Blob | null>(null);
  // đếm lượt để đồng hồ chạy lại mỗi lần tới lượt nói
  const [round, setRound] = useState(0);
  const latest = useRef('');
  const spoken = useRef(false);
  const mutedRef = useRef(muted);
  const typingRef = useRef(typing);
  // tăng mỗi khi rời câu, để lời đáp đến muộn không chen vào câu sau
  const run = useRef(0);

  const write = (text: string) => {
    latest.current = text.slice(0, ANSWER_MAX);
    setAnswer(latest.current);
  };
  const dictation = useDictation((text) => {
    spoken.current = true;
    write(`${latest.current} ${text}`.trim());
  });
  const sendRef = useRef<(last?: boolean) => unknown>(() => {});
  const recorder = useRecorder(SILENCE_MS, () => sendRef.current());

  const say = async (text: string, then: () => void, src?: string) => {
    const current = run.current;
    dictation.stop();
    setPhase('speaking');
    setLine(text);
    await speak(text || `Câu ${index + 1}. ${question.title}`, mutedRef.current, src);
    if (run.current === current) then();
  };
  const listen = () => {
    setPhase('listening');
    if (typingRef.current) return;
    if (cloudText) void recorder.start();
    else dictation.start();
  };
  const said = (extra = '') =>
    [...turns.current.filter((turn) => turn.who === 'ban').map((turn) => turn.text), extra].join(' ').trim();
  const finish = (extra = '') => {
    run.current++;
    cancel();
    dictation.stop();
    void recorder.stop();
    onDone(said(extra));
  };

  const reply = async (text: string) => {
    const current = run.current;
    turns.current.push({ who: 'ban', text });
    setHeard(text);
    write('');
    setRound((n) => n + 1);
    const next = await talk(question.id, turns.current).catch(() => ({
      reply: 'Mình ghi lại rồi. Mình sang câu tiếp theo nhé.',
      followup: false,
      audio: undefined,
    }));
    if (run.current !== current) return;
    turns.current.push({ who: 'sep', text: next.reply });
    const src = next.audio && `data:audio/wav;base64,${next.audio}`;
    say(next.reply, next.followup ? listen : () => finish(), src);
  };

  /** Gửi câu trả lời; last là hết giờ nên không hỏi thêm nữa. */
  const send = async (last = false) => {
    if (phase !== 'listening') return;
    const current = run.current;
    let text = latest.current.trim();
    if (cloudText && !typingRef.current) {
      setPhase('thinking');
      setFailure('');
      const audio = (await recorder.stop()) ?? unsent;
      if (run.current !== current) return;
      if (audio) {
        setUnsent(audio);
        try {
          text = (await transcribe(audio)).slice(0, ANSWER_MAX);
        } catch (error) {
          if (run.current !== current) return;
          setFailure((error as Error).message);
          setPhase('listening');
          return;
        }
        if (run.current !== current) return;
        setUnsent(null);
      }
    }
    if (last) return finish(text);
    if (!text) {
      setFailure('Mình chưa nghe rõ, bạn ghi âm lại giúp mình nhé.');
      setPhase('listening');
      return;
    }
    dictation.stop();
    spoken.current = false;
    setPhase('thinking');
    await reply(text);
  };

  useEffect(() => {
    sendRef.current = send;
    mutedRef.current = muted;
    typingRef.current = typing;
  });

  useEffect(() => {
    // trì hoãn một nhịp để lần gắn thử của React (dev) không đọc hai lần
    const ask = () => say('', listen, cloudVoice ? voiceUrl(question.id) : undefined);
    const timer = setTimeout(() => {
      if (index === 0) say(INTRO, ask, cloudVoice ? introUrl() : undefined);
      else ask();
      if (cloudVoice && nextId) warmVoice(nextId);
    });
    return () => {
      clearTimeout(timer);
      // bộ đếm chứ không phải ref tới DOM, cần giá trị mới nhất
      // eslint-disable-next-line react-hooks/exhaustive-deps
      run.current++;
    };
    // chỉ đọc câu hỏi một lần khi vào câu
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // nhận giọng bằng trình duyệt: im đủ lâu thì tự gửi
  useEffect(() => {
    if (phase !== 'listening' || !spoken.current || !answer || dictation.interim) return;
    const timer = setTimeout(() => sendRef.current(), SILENCE_MS);
    return () => clearTimeout(timer);
  }, [answer, dictation.interim, phase]);

  const listening = phase === 'listening';
  const recordMode = cloudText && !typing;
  const active = recorder.recording || dictation.listening;
  const problem = failure || recorder.error || dictation.error || camera.error;
  const canSend = listening && (recordMode ? recorder.recording || Boolean(unsent) : Boolean(answer.trim()));

  const toggleTyping = () => {
    if (!typing) {
      void recorder.stop();
      dictation.stop();
      setUnsent(null);
      setFailure('');
    }
    setTyping(!typing);
  };
  const toggleRecord = () => {
    setFailure('');
    setUnsent(null);
    if (!cloudText) return dictation.toggle();
    if (recorder.recording) void recorder.stop();
    else void recorder.start();
  };

  return (
    <div className="mx-auto flex h-dvh max-w-6xl flex-col gap-3 px-3 py-3 sm:px-4">
      <header className="flex items-center gap-3 text-sm text-white/70">
        <p className="shrink-0 font-semibold text-white">Phỏng vấn thử</p>
        <p className="shrink-0">
          Câu {index + 1}/{total}
        </p>
        <span className="flex-1" />
        <Elapsed since={props.startedAt} />
      </header>
      <div className="h-0.5 overflow-hidden rounded-full bg-white/10">
        <div
          className="h-full bg-[#8ab4f8] transition-[width] duration-700 ease-out"
          style={{ width: `${((index + 1) / total) * 100}%` }}
        />
      </div>

      <div
        className={`relative min-h-64 flex-1 overflow-hidden rounded-2xl bg-[#1b1c1f] ring-2 transition-shadow duration-300 ${phase === 'speaking' ? 'ring-[#8ab4f8]' : 'ring-transparent'}`}
      >
        <Image
          src={INTERVIEWER_PHOTO}
          alt=""
          fill
          priority
          sizes="(min-width: 1152px) 1120px, 100vw"
          className="call-photo object-cover object-[50%_30%]"
        />
        <div className="absolute inset-x-0 bottom-0 h-2/5 bg-gradient-to-t from-black/85 to-transparent" />

        <h1 className="call-in absolute left-3 right-36 top-3 w-fit max-w-md rounded-xl bg-black/60 px-4 py-2.5 text-sm font-semibold leading-snug text-pretty backdrop-blur-md sm:right-60 sm:text-base">
          {question.title}
        </h1>
        <div
          className={`absolute right-3 top-3 h-24 w-28 overflow-hidden rounded-xl shadow-2xl ring-2 transition-shadow sm:h-36 sm:w-52 ${active ? 'ring-emerald-400' : 'ring-white/15'}`}
        >
          <SelfView stream={camera.stream} />
          {active && (
            <span className="absolute bottom-1 right-2">
              <LevelBars level={cloudText ? recorder.level : 0.5} />
            </span>
          )}
        </div>

        <div className="absolute inset-x-3 bottom-3 flex flex-col items-center gap-2">
          {phase === 'thinking' ? (
            <Dots />
          ) : (
            line && (
              <p
                key={line}
                aria-live={(cloudVoice || hasVoice) && !muted ? 'off' : 'polite'}
                className="max-w-2xl text-center text-sm font-medium leading-relaxed [text-shadow:0_1px_3px_rgb(0_0_0/0.9)] sm:text-lg"
              >
                {line.split(' ').map((word, i) => (
                  // khoảng 0,22 giây một tiếng, gần với nhịp giọng đọc
                  <span key={i} className="call-word" style={{ animationDelay: `${i * 0.22}s` }}>
                    {word}{' '}
                  </span>
                ))}
              </p>
            )
          )}
          <p className="flex items-center gap-2 self-start rounded-lg bg-black/55 px-2.5 py-1 text-xs font-semibold">
            {phase === 'speaking' && <Speaking />}
            Tech Lead
            <span role="status" className="font-normal text-white/70">
              {STATUS[phase]}
            </span>
          </p>
        </div>
      </div>

      {heard && (
        <p key={heard} className="call-in line-clamp-2 px-1 text-sm text-white/60">
          <span className="font-semibold text-white/90">Bạn:</span> {heard}
        </p>
      )}
      {!cloudVoice && !hasVoice && (
        <p className="px-1 text-sm text-white/70">
          Trình duyệt này không có giọng đọc tiếng Việt. Mở bằng Microsoft Edge để nghe câu hỏi.
        </p>
      )}

      {(typing || !cloudText) && (
        <div>
          <textarea
            aria-label="Câu trả lời của bạn"
            value={answer}
            onChange={(event) => {
              // đang sửa bằng tay thì không tự gửi
              spoken.current = false;
              write(event.target.value);
            }}
            disabled={!listening}
            maxLength={ANSWER_MAX}
            placeholder={listening ? 'Nhập câu trả lời của bạn' : 'Chờ nghe xong câu hỏi'}
            className="max-h-40 min-h-20 w-full resize-none rounded-2xl border border-white/20 bg-black/30 px-4 py-3 leading-relaxed text-white [field-sizing:content] placeholder:text-white/50 disabled:opacity-60"
          />
          {dictation.interim && <p className="px-2 italic text-white/60">{dictation.interim}</p>}
        </div>
      )}
      {problem && (
        <p role="alert" className="call-in px-1 text-sm font-semibold text-amber-300">
          {problem}
        </p>
      )}

      <footer className="flex flex-wrap items-center justify-center gap-2 py-1 sm:gap-3">
        <RoundButton label={camera.on ? 'Tắt camera' : 'Bật camera'} pressed={camera.on} onClick={camera.toggle}>
          <Icon name={camera.on ? 'camera' : 'cameraOff'} />
        </RoundButton>
        <RoundButton
          label={muted ? 'Bật tiếng' : 'Tắt tiếng'}
          pressed={muted}
          onClick={() => {
            if (!muted) cancel();
            props.onMute();
          }}
        >
          <Icon name={muted ? 'muted' : 'sound'} />
        </RoundButton>
        <RoundButton label="Gõ thay vì nói" pressed={typing} onClick={toggleTyping}>
          <Icon name="keyboard" />
        </RoundButton>
        {!typing && (cloudText || dictation.supported) && (
          <button
            type="button"
            onClick={toggleRecord}
            disabled={!listening}
            aria-pressed={active}
            className={`flex min-h-12 items-center gap-2 whitespace-nowrap rounded-full px-5 font-bold transition disabled:opacity-40 ${active ? 'bg-rose-600 text-white' : 'bg-white/15 text-white hover:bg-white/25'}`}
          >
            <Icon name="mic" />
            {active ? 'Ghi lại từ đầu' : 'Ghi âm'}
          </button>
        )}
        <button
          type="button"
          onClick={() => send()}
          disabled={!canSend || Boolean(dictation.interim)}
          className="min-h-12 whitespace-nowrap rounded-full bg-[#8ab4f8] px-6 font-bold text-[#0b1f3a] transition hover:brightness-110 disabled:opacity-40"
        >
          {unsent && listening ? 'Gửi lại' : 'Gửi câu trả lời'}
        </button>
        {listening && <Countdown key={round} seconds={SECONDS} onExpire={() => sendRef.current(true)} />}
        <button
          type="button"
          onClick={() => finish(latest.current)}
          className="min-h-11 px-2 text-sm font-semibold text-white/70 hover:text-white"
        >
          Bỏ qua câu
        </button>
        <ConfirmButton
          label="Rời phòng"
          title="Rời buổi phỏng vấn?"
          question="Buổi này sẽ không có tổng kết."
          confirmLabel="Rời phòng"
          onConfirm={() => router.push('/phong-van')}
          className="min-h-12 whitespace-nowrap rounded-full bg-rose-600 px-4 text-sm font-bold text-white hover:bg-rose-700"
        />
      </footer>
    </div>
  );
}
