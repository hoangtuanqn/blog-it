'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { introUrl, talk, voiceUrl, warmVoice } from '@/api-requests/interview';
import { ConfirmButton } from '@/components/ui/ConfirmButton';
import { INTRO } from '@/config/constants';
import { useDictation } from '@/hooks/useDictation';
import { useSpeech } from '@/hooks/useSpeech';
import type { MockQuestion, Turn } from '@/lib/interview';
import { Countdown } from './Countdown';
import { Mascot, type Mood } from './Mascot';

const SECONDS = 120;
// nói xong rồi im chừng này thì tự gửi, như nói chuyện thật
const SILENCE_MS = 6000;
const ANSWER_MAX = 1200;

const STATUS = {
  speaking: 'Đang đặt câu hỏi',
  listening: 'Tới lượt bạn',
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
  nextId?: number;
  onMute: () => void;
  onDone: (answer: string) => void;
};

/** Một câu hỏi trong phòng phỏng vấn: người phỏng vấn đọc câu hỏi, nghe, đáp lại, có thể hỏi xoáy. */
export function InterviewRoom({ question, index, total, muted, cloudVoice, nextId, onMute, onDone }: Props) {
  const router = useRouter();
  const { hasVoice, speak, cancel } = useSpeech();
  const [phase, setPhase] = useState<keyof typeof STATUS>('speaking');
  const [line, setLine] = useState('');
  const [answer, setAnswer] = useState('');
  const turns = useRef<Turn[]>([]);
  // đếm lượt để đồng hồ chạy lại mỗi lần tới lượt nói
  const [round, setRound] = useState(0);
  const latest = useRef('');
  const spoken = useRef(false);
  const mutedRef = useRef(muted);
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
    dictation.start();
  };
  const said = (extra = '') =>
    [...turns.current.filter((turn) => turn.who === 'ban').map((turn) => turn.text), extra].join(' ').trim();
  const finish = (extra = '') => {
    run.current++;
    cancel();
    dictation.stop();
    onDone(said(extra));
  };

  const send = async () => {
    const text = latest.current.trim();
    if (!text || phase !== 'listening') return;
    const current = run.current;
    dictation.stop();
    spoken.current = false;
    turns.current.push({ who: 'ban', text });
    write('');
    setRound((n) => n + 1);
    setPhase('thinking');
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
  const sendRef = useRef(send);

  useEffect(() => {
    sendRef.current = send;
    mutedRef.current = muted;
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

  useEffect(() => {
    if (phase !== 'listening' || !spoken.current || !answer || dictation.interim) return;
    const timer = setTimeout(() => sendRef.current(), SILENCE_MS);
    return () => clearTimeout(timer);
  }, [answer, dictation.interim, phase]);

  const listening = phase === 'listening';
  const ring = phase === 'speaking' ? 'border-sun' : dictation.listening ? 'border-rose-400' : 'border-transparent';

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
              className={`h-1.5 flex-1 rounded-full ${i < index ? 'bg-sun' : i === index ? 'bg-white' : 'bg-white/20'}`}
            />
          ))}
        </ol>
        <button
          type="button"
          onClick={() => {
            if (!muted) cancel();
            onMute();
          }}
          aria-pressed={muted}
          className="min-h-11 shrink-0 text-sm font-semibold text-white/70 hover:text-white"
        >
          {muted ? 'Bật tiếng' : 'Tắt tiếng'}
        </button>
      </div>

      <div className="flex flex-1 flex-col items-center justify-center text-center">
        <h1 className="max-w-2xl font-display text-xl font-extrabold leading-snug text-pretty sm:text-3xl">
          {question.title}
        </h1>
        <div className="relative mt-4 sm:mt-8">
          {(phase === 'speaking' || dictation.listening) && (
            <span className={`absolute -inset-3 rounded-full border-2 motion-safe:animate-pulse ${ring}`} />
          )}
          <div
            className={`relative grid h-44 w-44 place-items-end justify-center overflow-hidden rounded-full border-4 bg-white/10 transition sm:h-64 sm:w-64 ${ring}`}
          >
            <Mascot key={phase} mood={MOODS[phase]} className="h-40 w-40 sm:h-60 sm:w-60" />
          </div>
        </div>
        <p role="status" className="mt-4 text-sm font-semibold text-sun">
          {STATUS[phase]}
        </p>
        {line && (
          <p
            key={line}
            aria-live={(cloudVoice || hasVoice) && !muted ? 'off' : 'polite'}
            className="mt-2 max-w-xl rounded-2xl bg-white px-5 py-3 font-semibold text-slate-900 shadow-xl motion-safe:animate-[pop_.3s_ease-out]"
          >
            {line}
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
          {listening && <Countdown key={round} seconds={SECONDS} onExpire={() => finish(latest.current)} />}
        </div>
        {dictation.interim && <p className="px-2 italic text-white/60">{dictation.interim}</p>}
        {dictation.error && (
          <p role="alert" className="px-2 py-1 text-sm text-sun">
            {dictation.error}
          </p>
        )}
        <div className="mt-2 flex items-center gap-3">
          {dictation.supported && (
            <button
              type="button"
              onClick={dictation.toggle}
              disabled={!listening}
              aria-pressed={dictation.listening}
              className={`whitespace-nowrap min-h-14 rounded-full px-5 font-bold transition disabled:opacity-40 ${dictation.listening ? 'bg-rose-600 text-white' : 'bg-sun text-onsun'}`}
            >
              {dictation.listening ? 'Đang nghe' : 'Bấm để nói'}
            </button>
          )}
          <button
            type="button"
            onClick={() => finish(latest.current)}
            className="whitespace-nowrap ml-auto min-h-11 px-3 text-sm font-semibold text-white/70 hover:text-white"
          >
            Bỏ qua
          </button>
          <button
            type="button"
            onClick={send}
            disabled={!listening || !answer.trim() || Boolean(dictation.interim)}
            className="whitespace-nowrap min-h-14 rounded-full bg-white px-6 font-bold text-slate-900 transition disabled:opacity-40"
          >
            Nói xong
          </button>
        </div>
      </div>
    </div>
  );
}
