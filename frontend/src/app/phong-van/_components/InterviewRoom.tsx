'use client';

import { useRouter } from 'next/navigation';
import { LuKeyboard, LuFlag, LuLogOut, LuMic, LuRotateCcw, LuSend, LuVolume2, LuVolumeX } from 'react-icons/lu';
import { useEffect, useRef, useState } from 'react';
import { introUrl, talk, transcribe, voiceUrl, warmVoice } from '@/api-requests/interview';
import { ConfirmButton } from '@/components/ui/ConfirmButton';
import { INTRO } from '@/config/constants';
import { useDictation } from '@/hooks/useDictation';
import { useRecorder } from '@/hooks/useRecorder';
import { useSpeech } from '@/hooks/useSpeech';
import type { MockQuestion, Turn } from '@/lib/interview';
import { newTurn, splitQuestion, step, TURN } from '@/lib/turnTaking';
import { Countdown } from './Countdown';
import { Credit } from './Credit';
import { ReportButton } from './Feedback';
import { VoiceOrb } from './VoiceOrb';

// shortcut: bản ghi dài quá thì máy chủ từ chối (2 MB), nên quá 3 phút là tự gửi
const MAX_RECORD_MS = 180_000;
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
  nextId?: number;
  /** Mốc hết giờ cả buổi, 0 là không giới hạn. */
  deadline: number;
  session: { sessionId: string; label: string };
  onMute: () => void;
  onDone: (text: string, timeUp: boolean) => void;
};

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
  const hearRef = useRef<(level: number) => void>(() => {});
  const recorder = useRecorder((level) => hearRef.current(level));
  const turn = useRef(newTurn());
  // việc làm tiếp khi người dùng chen ngang; null là đoạn đang đọc không cho chen
  const interrupt = useRef<(() => void) | null>(null);
  // phần của câu đang đọc đã phát tới đâu, 0..1
  const [progress, setProgress] = useState(0);
  // đã im một lúc sau khi nói: báo trước là sắp gửi
  const [closing, setClosing] = useState(false);

  const say = async (text: string, then: () => void, src?: string, voiced = text, bargeable = false) => {
    const current = run.current;
    dictation.stop();
    setPhase('speaking');
    setLine(text);
    setProgress(0);
    turn.current = newTurn();
    interrupt.current = bargeable ? then : null;
    if (bargeable && cloudText && !typingRef.current) void recorder.open();
    await speak(voiced, mutedRef.current, src, (done) => {
      if (run.current === current) setProgress(done);
    });
    if (run.current !== current) return;
    turn.current = newTurn();
    then();
  };
  const listen = () => {
    interrupt.current = null;
    setClosing(false);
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
    say(next.reply, next.followup ? listen : leave, src, next.reply, next.followup);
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
          text = (await transcribe(question.id, audio)).slice(0, ANSWER_MAX);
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
      setFailure('Mình chưa nghe rõ, bạn nói lại giúp mình nhé.');
      listen();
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

  // mỗi nhịp micro: đang đọc thì dò chen ngang, đang nghe thì dò xem đã nói xong chưa
  const hear = (level: number) => {
    if (!cloudText || typing) return;
    if (phase === 'speaking') {
      const then = interrupt.current;
      if (!then || step(turn.current, level, true) !== 'barge') return;
      interrupt.current = null;
      run.current++;
      cancel();
      then();
    } else if (phase === 'listening' && recorder.recording) {
      const action = step(turn.current, level, false);
      setClosing(turn.current.spoken >= TURN.minSpeechMs && turn.current.quiet >= 1000);
      if (action === 'send') void send();
    }
  };

  useEffect(() => {
    hearRef.current = hear;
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
        true,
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
      recorder.close();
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
    turn.current = newTurn();
    setClosing(false);
    // đang ghi mà bấm thì bỏ bản cũ, ghi lại từ đầu
    void recorder.stop();
    void recorder.start();
  };

  const thinking = phase === 'thinking';
  const speaking = phase === 'speaking';
  const words = line.split(' ');
  const spoken = Math.ceil(progress * words.length);
  const { ask, rest } = splitQuestion(line);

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
        <ReportButton
          {...props.session}
          questionId={question.id}
          // đang gõ báo lỗi thì không đọc và không thu tiếng nữa
          onOpen={() => {
            cancel();
            if (!typing) toggleTyping();
          }}
          className="grid h-11 w-11 shrink-0 place-items-center rounded-full border border-white/20 text-lg text-white/80 transition hover:border-sun hover:text-white"
        >
          <LuFlag aria-hidden="true" />
          <span className="sr-only">Báo lỗi</span>
        </ReportButton>
      </div>

      <div className="flex flex-1 flex-col items-center justify-center text-center">
        <h1 className="sr-only">Phỏng vấn thử, câu {index + 1}</h1>
        <VoiceOrb mode={phase} level={active ? recorder.level : 0} />
        <p role="status" className="mt-6 text-sm font-semibold text-white/60">
          Tech Lead · {closing && listening ? 'Sắp gửi, nói tiếp nếu chưa xong' : STATUS[phase]}
        </p>
        {/* chữ chạy theo tiếng; đọc xong thì câu hỏi hiện to */}
        <div
          aria-live={(cloudVoice || hasVoice) && !muted ? 'off' : 'polite'}
          className="mt-3 min-h-32 w-full max-w-2xl text-pretty"
        >
          {thinking ? null : speaking ? (
            <p className="text-xl leading-relaxed font-semibold">
              {words.map((word, i) => (
                <span key={i} className={`transition-opacity duration-200 ${i < spoken ? '' : 'opacity-0'}`}>
                  {word}{' '}
                </span>
              ))}
            </p>
          ) : (
            <div key={line} className="motion-safe:animate-[pop_.3s_ease-out]">
              {rest && <p className="mb-3 text-base text-white/65">{rest}</p>}
              <p className="font-display text-2xl leading-snug font-extrabold sm:text-3xl">{ask}</p>
            </div>
          )}
        </div>
        {!cloudVoice && !hasVoice && (
          <p className="mt-3 text-sm text-white/70">
            Trình duyệt này không có giọng đọc tiếng Việt. Mở bằng Microsoft Edge để nghe câu hỏi.
          </p>
        )}
      </div>

      <div className="mt-5 rounded-3xl border border-white/15 bg-black/30 p-3 backdrop-blur has-[textarea:focus]:border-sun has-[textarea:focus]:ring-2 has-[textarea:focus]:ring-sun">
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
              {recorder.recording
                ? 'Cứ nói tự nhiên, ngừng lại là mình tự nhận.'
                : listening
                  ? 'Bấm micro rồi trả lời.'
                  : 'Chờ nghe xong câu hỏi'}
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
