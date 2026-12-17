'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { introUrl, talk, transcribe, voiceUrl, warmVoice } from '@/api-requests/interview';
import { ConfirmButton } from '@/components/ui/ConfirmButton';
import { INTRO } from '@/config/constants';
import { useDictation } from '@/hooks/useDictation';
import { useRecorder } from '@/hooks/useRecorder';
import { useSpeech } from '@/hooks/useSpeech';
import type { MockQuestion, Turn } from '@/lib/interview';
import { Countdown } from './Countdown';
import { Mascot, type Mood } from './Mascot';

const SECONDS = 120;
// nói xong rồi im chừng này thì tự gửi, như nói chuyện thật
const SILENCE_MS = 6000;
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
  onMute: () => void;
  onDone: (answer: string) => void;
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

  // nhận giọng bằng trình duyệt: im đủ lâu thì tự gửi
  useEffect(() => {
    if (phase !== 'listening' || !spoken.current || !answer || dictation.interim) return;
    const timer = setTimeout(() => sendRef.current(), SILENCE_MS);
    return () => clearTimeout(timer);
  }, [answer, dictation.interim, phase]);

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

  const ring = phase === 'speaking' ? 'border-sun' : active ? 'border-emerald-400' : 'border-white/10';

  return (
    <div className="mx-auto flex min-h-dvh max-w-3xl flex-col px-4 pb-5">
      <div className="flex items-center gap-3 py-3">
        <ConfirmButton
          label="Rời phòng"
          title="Rời buổi phỏng vấn?"
          question="Buổi này sẽ không có tổng kết."
          confirmLabel="Rời phòng"
          onConfirm={() => router.push('/phong-van')}
          className="min-h-11 shrink-0 text-sm font-semibold text-white/70 hover:text-white"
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
          className="min-h-11 shrink-0 text-sm font-semibold text-white/70 hover:text-white"
        >
          {muted ? 'Bật tiếng' : 'Tắt tiếng'}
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
        <p role="status" className="mt-6 text-sm font-semibold text-sun">
          {STATUS[phase]}
        </p>
        {/* câu hỏi và lời đáp chỉ hiện ra đúng lúc được nói */}
        {line && (
          <p
            key={line}
            aria-live={(cloudVoice || hasVoice) && !muted ? 'off' : 'polite'}
            className="mt-2 max-w-xl rounded-2xl bg-white px-5 py-3 text-lg font-bold text-pretty text-slate-900 shadow-xl motion-safe:animate-[pop_.3s_ease-out]"
          >
            {line}
          </p>
        )}
        {heard && (
          <p key={heard} className="mt-3 line-clamp-2 max-w-xl text-sm text-white/60">
            <span className="font-semibold text-white/90">Bạn:</span> {heard}
          </p>
        )}
        {!cloudVoice && !hasVoice && (
          <p className="mt-3 text-sm text-white/70">
            Trình duyệt này không có giọng đọc tiếng Việt. Mở bằng Microsoft Edge để nghe câu hỏi.
          </p>
        )}
      </div>

      <div className="mt-5 rounded-3xl border border-white/15 bg-black/30 p-3 backdrop-blur">
        <div className="flex items-start gap-3">
          {recordMode ? (
            <div className="flex min-h-14 flex-1 items-center gap-3 px-2 text-white/70">
              {recorder.recording ? (
                <>
                  <LevelBars level={recorder.level} />
                  Đang ghi âm, ngừng vài giây là tự gửi.
                </>
              ) : listening ? (
                'Bấm ghi âm rồi trả lời.'
              ) : (
                'Chờ nghe xong câu hỏi'
              )}
            </div>
          ) : (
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
              placeholder={listening ? 'Cứ nói, chữ sẽ hiện ở đây. Gõ cũng được.' : 'Chờ nghe xong câu hỏi'}
              className="max-h-40 min-h-14 flex-1 resize-none bg-transparent px-2 py-1 leading-relaxed text-white outline-none [field-sizing:content] placeholder:text-white/50 disabled:opacity-60"
            />
          )}
          {listening && <Countdown key={round} seconds={SECONDS} onExpire={() => sendRef.current(true)} />}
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
              className={`min-h-14 rounded-full px-5 font-bold whitespace-nowrap transition disabled:opacity-40 ${active ? 'bg-rose-600 text-white' : 'bg-sun text-onsun'}`}
            >
              {active ? 'Ghi lại từ đầu' : 'Ghi âm'}
            </button>
          )}
          {cloudText && (
            <button
              type="button"
              onClick={toggleTyping}
              className="order-last min-h-11 basis-full text-sm font-semibold whitespace-nowrap text-white/70 underline hover:text-white sm:order-none sm:basis-auto"
            >
              {typing ? 'Trả lời bằng giọng' : 'Gõ thay vì nói'}
            </button>
          )}
          <button
            type="button"
            onClick={() => finish(latest.current)}
            className="ml-auto min-h-11 px-2 text-sm font-semibold whitespace-nowrap text-white/70 hover:text-white"
          >
            Bỏ qua
          </button>
          <button
            type="button"
            onClick={() => send()}
            disabled={!canSend || Boolean(dictation.interim)}
            className="min-h-14 rounded-full bg-white px-6 font-bold whitespace-nowrap text-slate-900 transition disabled:opacity-40"
          >
            {unsent && listening ? 'Gửi lại' : 'Nói xong'}
          </button>
        </div>
      </div>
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
