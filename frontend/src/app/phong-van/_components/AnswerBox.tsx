'use client';

import { useEffect, useRef, useState } from 'react';
import { transcribe } from '@/api-requests/interview';
import { useDictation } from '@/hooks/useDictation';
import { useRecorder } from '@/hooks/useRecorder';

// khớp với giới hạn ở máy chủ
export const ANSWER_MIN = 20;
const ANSWER_MAX = 4000;
// shortcut: bản ghi quá 2 MB bị máy chủ từ chối, nên 3 phút là tự dừng
const MAX_RECORD_MS = 180_000;
const WAVE = ['h-3', 'h-6', 'h-4', 'h-7', 'h-3', 'h-5'];

type Props = {
  questionId: number;
  value: string;
  onChange: (text: string) => void;
  onSubmit: () => void;
  submitLabel: string;
  disabled: boolean;
  onListening?: (listening: boolean) => void;
  /** Ghi âm rồi gửi máy chủ chép lời, thay cho nhận giọng của trình duyệt. */
  cloud?: boolean;
};

/** Ô trả lời bằng chữ hoặc giọng nói. */
export function AnswerBox({ questionId, value, onChange, onSubmit, submitLabel, disabled, onListening, cloud }: Props) {
  // micro giữ callback từ lúc bắt đầu nghe, nên đọc chữ mới nhất qua ref
  const latest = useRef(value);
  useEffect(() => {
    latest.current = value;
  }, [value]);
  const dictation = useDictation((text) => {
    latest.current = `${latest.current} ${text}`.trim().slice(0, ANSWER_MAX);
    onChange(latest.current);
  });
  const recorder = useRecorder();
  const [converting, setConverting] = useState(false);
  const [failure, setFailure] = useState('');
  const [heard, setHeard] = useState(false);
  // đoạn ghi chưa chép được thì giữ lại để gửi lại
  const [unsent, setUnsent] = useState<Blob | null>(null);

  const convert = async (audio: Blob) => {
    setConverting(true);
    setFailure('');
    try {
      const text = await transcribe(questionId, audio);
      setHeard(Boolean(text));
      latest.current = `${latest.current} ${text}`.trim().slice(0, ANSWER_MAX);
      onChange(latest.current);
      setUnsent(null);
      if (!text) setFailure('Mình chưa nghe rõ, bạn ghi âm lại giúp mình nhé.');
    } catch (error) {
      setUnsent(audio);
      setFailure((error as Error).message);
    }
    setConverting(false);
  };
  const stopRecording = async () => {
    const audio = await recorder.stop();
    if (audio) await convert(audio);
  };
  const toggleMic = () => {
    if (!cloud) return dictation.toggle();
    if (recorder.recording) return void stopRecording();
    setFailure('');
    setUnsent(null);
    void recorder.start();
  };
  const stopRef = useRef(stopRecording);
  useEffect(() => {
    stopRef.current = stopRecording;
  });
  useEffect(() => {
    if (!recorder.recording) return;
    const timer = setTimeout(() => void stopRef.current(), MAX_RECORD_MS);
    return () => clearTimeout(timer);
  }, [recorder.recording]);

  const listening = cloud ? recorder.recording : dictation.listening;
  const canSpeak = cloud || dictation.supported;
  const problem = failure || recorder.error || dictation.error;
  useEffect(() => onListening?.(listening), [listening, onListening]);
  const count = value.trim().length;

  return (
    <>
      <div
        className={`mt-3 rounded-[1.75rem] border bg-bg text-left text-fg shadow-lg transition ${listening ? 'border-rose-500 shadow-rose-500/15' : 'border-field shadow-black/5 focus-within:border-accent focus-within:shadow-xl focus-within:shadow-accent/15'}`}
      >
        <textarea
          aria-label="Câu trả lời của bạn"
          data-answer
          value={value}
          onChange={(event) => onChange(event.target.value)}
          maxLength={ANSWER_MAX}
          placeholder={canSpeak ? 'Nói như đang ngồi trước người phỏng vấn, hoặc gõ vào đây' : 'Gõ câu trả lời của bạn'}
          // ô tự cao theo chữ; trình duyệt chưa hỗ trợ field-sizing thì giữ min-h
          className="block max-h-80 min-h-28 w-full resize-none bg-transparent px-5 pt-5 text-[1.05rem] leading-relaxed outline-none [field-sizing:content] placeholder:text-muted"
        />
        {dictation.interim && <p className="px-5 italic text-muted">{dictation.interim}</p>}
        <div className="flex items-center gap-3 p-3">
          {canSpeak && (
            <button
              type="button"
              aria-pressed={listening}
              aria-label={listening ? 'Dừng nghe' : 'Nói câu trả lời'}
              onClick={toggleMic}
              disabled={converting}
              className={`grid h-12 w-12 shrink-0 place-items-center rounded-full transition hover:scale-105 active:scale-95 ${listening ? 'bg-rose-600 text-white' : 'bg-sun text-onsun'}`}
            >
              {listening ? <span className="h-4 w-4 rounded-[4px] bg-current" /> : <MicIcon />}
            </button>
          )}
          {listening ? (
            <span className="flex items-center gap-1 text-rose-700 dark:text-rose-400">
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
          ) : converting ? (
            <span role="status" className="flex items-center gap-2 text-sm font-semibold text-muted">
              <span
                aria-hidden="true"
                className="h-4 w-4 animate-spin rounded-full border-2 border-line border-t-accent motion-reduce:animate-none"
              />
              Đang chép lời
            </span>
          ) : unsent ? (
            <button
              type="button"
              onClick={() => void convert(unsent)}
              className="min-h-11 text-sm font-semibold text-accent underline"
            >
              Gửi lại đoạn ghi âm
            </button>
          ) : (
            <span className="text-sm text-muted">
              {count > 0 && count < ANSWER_MIN
                ? `Thêm ${ANSWER_MIN - count} ký tự`
                : count > 0 && heard && 'Xem lại thuật ngữ trước khi chấm'}
            </span>
          )}
          <button
            type="button"
            onClick={() => {
              dictation.stop();
              onSubmit();
            }}
            // đợi chốt xong cụm đang nói, không thì mất chữ cuối
            disabled={disabled || converting || recorder.recording || Boolean(dictation.interim)}
            className="ml-auto min-h-12 rounded-full bg-accent px-7 font-semibold text-onacc transition hover:opacity-90 disabled:bg-card disabled:text-muted"
          >
            {submitLabel}
          </button>
        </div>
      </div>
      {problem && (
        <p role="alert" className="mt-3 rounded-xl bg-bg px-4 py-3 text-left text-sm text-rose-700 dark:text-rose-400">
          {problem}
        </p>
      )}
    </>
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
