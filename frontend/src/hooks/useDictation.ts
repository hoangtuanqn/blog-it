import { useEffect, useRef, useState, useSyncExternalStore } from 'react';

// TypeScript chưa có kiểu cho Web Speech API
interface Recognition {
  lang: string;
  continuous: boolean;
  onresult: (event: {
    resultIndex: number;
    results: ArrayLike<{ isFinal: boolean; 0: { transcript: string } }>;
  }) => void;
  onerror: (event: { error: string }) => void;
  onend: () => void;
  start: () => void;
  stop: () => void;
  abort: () => void;
}

type SpeechWindow = {
  SpeechRecognition?: new () => Recognition;
  webkitSpeechRecognition?: new () => Recognition;
};

const engine = () => {
  const scope = window as unknown as SpeechWindow;
  return scope.SpeechRecognition ?? scope.webkitSpeechRecognition;
};

// trình duyệt không đổi khả năng này giữa chừng, nên không có gì để theo dõi
const noChange = () => () => {};

/** Đổi giọng nói thành chữ bằng tính năng có sẵn của trình duyệt. */
export function useDictation(onText: (text: string) => void) {
  const supported = useSyncExternalStore(
    noChange,
    () => Boolean(engine()),
    () => false,
  );
  const [listening, setListening] = useState(false);
  const [error, setError] = useState('');
  const current = useRef<Recognition | null>(null);

  useEffect(() => () => current.current?.abort(), []);

  const toggle = () => {
    if (listening) return current.current?.stop();
    const Engine = engine();
    if (!Engine) return;
    const recognition = new Engine();
    recognition.lang = 'vi-VN';
    recognition.continuous = true;
    recognition.onresult = ({ resultIndex, results }) => {
      for (let i = resultIndex; i < results.length; i++) {
        if (results[i].isFinal) onText(results[i][0].transcript.trim());
      }
    };
    recognition.onerror = (event) => {
      setError(
        event.error === 'not-allowed' ? 'Bạn chưa cho phép dùng micro.' : 'Không nghe được, thử lại hoặc gõ tay.',
      );
    };
    recognition.onend = () => setListening(false);
    current.current = recognition;
    setError('');
    setListening(true);
    recognition.start();
  };

  const stop = () => current.current?.stop();

  return { supported, listening, error, toggle, stop };
}
