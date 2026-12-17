'use client';

import { useRouter } from 'next/navigation';
import { LuKeyboard, LuLogOut, LuMic, LuRotateCcw, LuSend, LuVolume2, LuVolumeX } from 'react-icons/lu';
import { useEffect, useRef, useState } from 'react';
import { introUrl, talk, transcribe, voiceUrl, warmVoice } from '@/api-requests/interview';
import { ConfirmButton } from '@/components/ui/ConfirmButton';
import { INTRO } from '@/config/constants';
import { useDictation } from '@/hooks/useDictation';
import { useRecorder } from '@/hooks/useRecorder';
import { useSpeech } from '@/hooks/useSpeech';
import type { MockQuestion, Turn } from '@/lib/interview';
import { Countdown } from './Countdown';
import { Credit } from './Credit';
import { Mascot, type Mood } from './Mascot';

// shortcut: bản ghi dài quá thì máy chủ từ chối (2 MB), nên quá 3 phút là tự gửi
const MAX_RECORD_MS = 180_000;
const ANSWER_MAX = 1200;

const STATUS = {
  speaking: 'Đang nói',
  listening: 'Đang nghe bạn',
  thinking: 'Đang xem câu trả lời',
};
const MOODS: Record<keyof typeof STATUS, Mood> = { speaking: 'talking', listening: 'listening', thinking: 'thinking' };

type Props = {
  question: MockQuestion;
  index: number;
  total: number;
  muted: boolean;
  /** Máy chủ tạo được giọng; không thì dùng giọng trình duyệt */
  cloudVoice: boolean;
  /** Máy chủ chép được lời từ file ghi âm; không thì nhận giọng bằng trình duyệt */
  cloudText: boolean;
  nextId?: number;
  /** Mốc hết giờ cả buổi, 0 là không giới hạn. */
  deadline: number;
  onMute: () => void;
  onDone: (text: string, timeUp: boolean) => void;
};

// ký hiệu nghề bay quanh người phỏng vấn
const CHIPS = [
  { text: '</>', place: '-left-10 top-4 sm:-left-20' },
  { text: '{ }', place: '-right-10 top-16 sm:-right-20' },
  { text: 'API', place: '-left-12 bottom-10 sm:-left-24' },
  { text: 'SQL', place: '-right-11 bottom-2 sm:-right-20' },
];

/** Một câu hỏi trong phòng phỏng vấn: người phỏng vấn đọc câu hỏi, nghe, đáp lại, có thể hỏi xoáy. */
export function InterviewRoom(props: Props) {
  const { question, index, total, muted, cloudVoice, cloudText, nextId, onDone } = props;
  const router = useRouter();
  const { hasVoice, speak, cancel } = useSpeech();
  const [phase, setPhase] = useState<keyof typeof STATUS>('speaking');
  const [line, setLine] = useState('');
  const [answer, setAnswer] = useState('');
  const [failure, setFailure] = useState('');
  const [typing, setTyping] = useState(false);
  const turns = useRef<Turn[]>([]);
  // đoạn ghi âm chưa chép được, giữ lại để bấm gửi lại chứ không mất câu trả lời
  const [unsent, setUnsent] = useState<Blob | null>(null);
  const latest = useRef('');
  const mutedRef = useRef(muted);
  const typingRef = useRef(typing);
  // tăng mỗi khi rời câu, để lời đáp đến muộn không chen vào câu sau
  const run = useRef(0);
  const over = useRef(false);
  const [seconds] = useState(() => Math.max(1, Math.round((props.deadline - Date.now()) / 1000)));

  const write = (text: string) => {
    latest.current = text.slice(0, ANSWER_MAX);
    setAnswer(latest.current);
  };
  const dictation = useDictation((text) => {
    write(`${latest.current} ${text}`.trim());
  });
  const sendRef = useRef<(last?: boolean) => unknown>(() => {});
  const recorder = useRecorder();

  const say = async (text: string, then: () => void, src?: string, voiced = text) => {
    const current = run.current;
    dictation.stop();
    setPhase('speaking');
    setLine(text);
    await speak(voiced, mutedRef.current, src);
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
    onDone(said(extra), over.current);
  };

  const reply = async (text: string) => {
    const current = run.current;
    turns.current.push({ who: 'ban', text });
    write('');
    const next = await talk(question.id, turns.current).catch(() => ({
      reply: 'Mình ghi lại rồi. Mình sang câu tiếp theo nhé.',
      followup: false,
      audio: undefined,
    }));
    if (run.current !== current) return;
    if (over.current) return finish();
    turns.current.push({ who: 'sep', text: next.reply });
    const src = next.audio && `data:audio/wav;base64,${next.audio}`;
    const leave = () => {
      const stay = run.current;
      setTimeout(() => run.current === stay && finish(), 1500);
    };
    say(next.reply, next.followup ? listen : leave, src);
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
          if (over.current) return finish();
          setFailure((error as Error).message);
          setPhase('listening');
          return;
        }
        if (run.current !== current) return;
        setUnsent(null);
      }
    }
    if (last || over.current) return finish(text);
    if (!text) {
      setFailure('Mình chưa nghe rõ, bạn ghi âm lại giúp mình nhé.');
      setPhase('listening');
      return;
    }
    dictation.stop();
    setPhase('thinking');
    await reply(text);
  };

  // hết giờ: đang nghe thì gửi nốt, đang đọc thì dừng luôn, đang xử lý thì chờ xong rồi dừng
  const timeUp = () => {
    over.current = true;
    if (phase === 'listening') void send(true);
    else if (phase === 'speaking') finish();
  };

  useEffect(() => {
    if (!recorder.recording) return;
    const timer = setTimeout(() => sendRef.current(), MAX_RECORD_MS);
    return () => clearTimeout(timer);
  }, [recorder.recording]);

  useEffect(() => {
    sendRef.current = send;
    mutedRef.current = muted;
    typingRef.current = typing;
  });

  useEffect(() => {
    // trì hoãn một nhịp để lần gắn thử của React (dev) không đọc hai lần
    const ask = () =>
      say(
        question.title,
        listen,
        cloudVoice ? voiceUrl(question.id) : undefined,
        `Câu ${index + 1}. ${question.title}`,
      );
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

  const listening = phase === 'listening';
  const recordMode = cloudText && !typing;
  const active = recorder.recording || dictation.listening;
  const problem = failure || recorder.error || dictation.error;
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

  const thinking = phase === 'thinking';
  const ring = phase === 'speaking' ? 'border-sun' : active ? 'border-emerald-400' : 'border-white/10';

  return (
    <div className="mx-auto flex min-h-dvh max-w-3xl flex-col px-4 pb-5">
      <div className="flex items-center gap-3 py-3">
        <ConfirmButton
          label={
            <span title="Rời phòng">
              <LuLogOut aria-hidden="true" />
              <span className="sr-only">Rời phòng</span>
            </span>
          }
          title="Rời buổi phỏng vấn?"
          question="Buổi này sẽ không có tổng kết."
          confirmLabel="Rời phòng"
          onConfirm={() => router.push('/phong-van')}
          className="grid h-11 w-11 shrink-0 place-items-center rounded-full border border-white/20 text-lg text-white/80 transition hover:border-sun hover:text-white"
        />
        <ol className="flex flex-1 gap-1.5" aria-label={`Câu ${index + 1} trên ${total}`}>
          {Array.from({ length: total }, (_, i) => (
            <li
              key={i}
              className={`h-1.5 flex-1 rounded-full transition-colors duration-500 ${i < index ? 'bg-sun' : i === index ? 'bg-white' : 'bg-white/20'}`}
            />
          ))}
        </ol>
        <button
          type="button"
          onClick={() => {
            if (!muted) cancel();
            props.onMute();
          }}
          aria-pressed={muted}
          aria-label={muted ? 'Bật tiếng' : 'Tắt tiếng'}
          title={muted ? 'Bật tiếng' : 'Tắt tiếng'}
          className="grid h-11 w-11 shrink-0 place-items-center rounded-full border border-white/20 text-lg text-white/80 transition hover:border-sun hover:text-white"
        >
          {muted ? <LuVolumeX aria-hidden="true" /> : <LuVolume2 aria-hidden="true" />}
        </button>
      </div>

      <div className="flex flex-1 flex-col items-center justify-center text-center">
        <h1 className="sr-only">Phỏng vấn thử, câu {index + 1}</h1>
        <div className="relative mt-4">
          {(phase === 'speaking' || active) && (
            <>
              <span className={`absolute -inset-3 rounded-full border-2 motion-safe:animate-pulse ${ring}`} />
              <span className={`absolute -inset-7 rounded-full border opacity-40 motion-safe:animate-pulse ${ring}`} />
            </>
          )}
          <div
            className={`relative grid h-44 w-44 place-items-end justify-center overflow-hidden rounded-full border-4 bg-gradient-to-b from-sky-300/30 to-white/5 shadow-2xl transition-colors duration-500 sm:h-72 sm:w-72 ${ring}`}
          >
            <Mascot key={phase} mood={MOODS[phase]} className="h-40 w-40 sm:h-[17rem] sm:w-[17rem]" />
          </div>
          {thinking && (
            <span
              aria-hidden="true"
              className="absolute -inset-3 animate-spin rounded-full border-4 border-transparent border-t-sun motion-reduce:animate-none"
            />
          )}
          {CHIPS.map((chip, i) => (
            <span
              key={chip.text}
              aria-hidden="true"
              className={`chip absolute rounded-xl bg-white/10 px-2.5 py-1 font-mono text-sm font-bold text-sun backdrop-blur ${chip.place}`}
              style={{ animationDelay: `${i * -1.2}s` }}
            >
              {chip.text}
            </span>
          ))}
        </div>
        <div className="mt-8 w-full max-w-xl overflow-hidden rounded-2xl bg-white text-left text-slate-900 shadow-2xl ring-1 ring-black/5">
          <div className="flex items-center justify-between gap-3 border-b border-slate-100 bg-slate-50 px-5 py-2.5">
            <p className="truncate text-sm font-bold">
              Tech Lead{' '}
              <span className="font-medium text-slate-500">
                <span className="hidden sm:inline">· Người phỏng vấn</span>
              </span>
            </p>
            <p role="status" className="flex shrink-0 items-center gap-2 text-xs font-semibold text-slate-500">
              <span
                aria-hidden="true"
                className={`h-2 w-2 rounded-full ${active ? 'bg-emerald-500' : 'bg-amber-500'} ${listening && !active ? '' : 'motion-safe:animate-pulse'}`}
              />
              {STATUS[phase]}
            </p>
          </div>
          {/* câu hỏi và lời đáp chỉ hiện ra đúng lúc được nói */}
          <div className="min-h-24 px-5 py-4">
            {thinking ? (
              <div className="space-y-3 py-1 motion-safe:animate-pulse" aria-hidden="true">
                <div className="h-3 w-11/12 rounded-full bg-slate-200" />
                <div className="h-3 w-4/5 rounded-full bg-slate-200" />
                <div className="h-3 w-3/5 rounded-full bg-slate-200" />
              </div>
            ) : (
              <p
                key={line}
                aria-live={(cloudVoice || hasVoice) && !muted ? 'off' : 'polite'}
                className="text-lg leading-relaxed font-semibold text-pretty motion-safe:animate-[pop_.3s_ease-out]"
              >
                {line}
              </p>
            )}
          </div>
        </div>
        {!cloudVoice && !hasVoice && (
          <p className="mt-3 text-sm text-white/70">
            Trình duyệt này không có giọng đọc tiếng Việt. Mở bằng Microsoft Edge để nghe câu hỏi.
          </p>
        )}
      </div>

      <div className="mt-5 rounded-3xl border border-white/15 bg-black/30 p-3 backdrop-blur">
        <div className="flex items-start gap-3">
          {thinking ? (
            <div className="flex min-h-14 flex-1 items-center gap-3 px-2 font-semibold text-white">
              <span
                aria-hidden="true"
                className="h-5 w-5 animate-spin rounded-full border-2 border-white/25 border-t-sun motion-reduce:animate-none"
              />
              Đang xử lý câu trả lời
            </div>
          ) : recordMode ? (
            <div className="flex min-h-14 flex-1 items-center gap-3 px-2 text-white/70">
              {recorder.recording ? (
                <>
                  <LevelBars level={recorder.level} />
                  Đang ghi âm. Trả lời xong thì bấm nút gửi.
                </>
              ) : listening ? (
                'Bấm micro rồi trả lời.'
              ) : (
                'Chờ nghe xong câu hỏi'
              )}
            </div>
          ) : (
            <textarea
              aria-label="Câu trả lời của bạn"
              value={answer}
              onChange={(event) => {
                write(event.target.value);
              }}
              disabled={!listening}
              maxLength={ANSWER_MAX}
              placeholder={listening ? 'Cứ nói, chữ sẽ hiện ở đây. Gõ cũng được.' : 'Chờ nghe xong câu hỏi'}
              className="max-h-40 min-h-14 flex-1 resize-none bg-transparent px-2 py-1 leading-relaxed text-white outline-none [field-sizing:content] placeholder:text-white/50 disabled:opacity-60"
            />
          )}
          {props.deadline > 0 && <Countdown seconds={seconds} onExpire={timeUp} />}
        </div>
        {dictation.interim && <p className="px-2 italic text-white/60">{dictation.interim}</p>}
        {problem && (
          <p role="alert" className="px-2 py-1 text-sm text-sun">
            {problem}
          </p>
        )}
        <div className="mt-2 flex flex-wrap items-center gap-3">
          {!typing && (cloudText || dictation.supported) && (
            <button
              type="button"
              onClick={toggleRecord}
              disabled={!listening}
              aria-pressed={active}
              aria-label={active ? 'Ghi lại từ đầu' : 'Ghi âm'}
              title={active ? 'Ghi lại từ đầu' : 'Ghi âm'}
              className={`grid h-11 w-11 shrink-0 place-items-center rounded-full text-lg transition disabled:opacity-40 ${active ? 'bg-rose-600 text-white' : 'bg-sun text-onsun'}`}
            >
              {active ? <LuRotateCcw aria-hidden="true" /> : <LuMic aria-hidden="true" />}
            </button>
          )}
          {cloudText && (
            <button
              type="button"
              onClick={toggleTyping}
              aria-label={typing ? 'Trả lời bằng giọng' : 'Gõ thay vì nói'}
              title={typing ? 'Trả lời bằng giọng' : 'Gõ thay vì nói'}
              className="grid h-11 w-11 shrink-0 place-items-center rounded-full border border-white/20 text-lg text-white/80 transition hover:border-sun hover:text-white"
            >
              {typing ? <LuMic aria-hidden="true" /> : <LuKeyboard aria-hidden="true" />}
            </button>
          )}
          <button
            type="button"
            onClick={() => finish(latest.current)}
            className="ml-auto min-h-11 px-2 text-sm font-semibold whitespace-nowrap text-white/70 underline hover:text-white"
          >
            Bỏ qua
          </button>
          <button
            type="button"
            onClick={() => send()}
            disabled={!canSend || Boolean(dictation.interim)}
            aria-label={unsent && listening ? 'Gửi lại' : 'Nói xong'}
            title={unsent && listening ? 'Gửi lại' : 'Nói xong, gửi câu trả lời'}
            className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-white text-lg text-slate-900 transition disabled:opacity-40"
          >
            <LuSend aria-hidden="true" />
          </button>
        </div>
      </div>
      <Credit />
    </div>
  );
}

/** Vạch âm lượng: người dùng thấy micro đang nghe mình. */
function LevelBars({ level }: { level: number }) {
  return (
    <span className="flex h-6 items-center gap-1" aria-hidden="true">
      {[0.6, 1, 0.8, 1, 0.6].map((weight, i) => (
        <span
          key={i}
          className="w-1.5 rounded-full bg-emerald-400 transition-[height] duration-100"
          style={{ height: `${Math.max(0.2, Math.min(1, level * weight * 1.5)) * 100}%` }}
        />
      ))}
    </span>
  );
}
