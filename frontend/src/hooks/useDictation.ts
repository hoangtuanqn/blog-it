import { useEffect, useRef, useState, useSyncExternalStore } from 'react';

// TypeScript chưa có kiểu cho Web Speech API
interface Recognition {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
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

const MESSAGES: Record<string, string> = {
  'not-allowed': 'Trình duyệt đang chặn micro. Bấm biểu tượng cạnh thanh địa chỉ, cho phép micro rồi tải lại trang.',
  'audio-capture': 'Không tìm thấy micro trên máy này.',
  'no-speech': 'Chưa nghe thấy gì. Bấm micro và nói lại nhé.',
  network: 'Mất kết nối tới dịch vụ nhận giọng của trình duyệt.',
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
  const [interim, setInterim] = useState('');
  const current = useRef<Recognition | null>(null);

  useEffect(() => () => current.current?.abort(), []);

  const start = () => {
    if (current.current) return;
    const Engine = engine();
    if (!Engine) return;
    const recognition = new Engine();
    recognition.lang = 'vi-VN';
    recognition.continuous = true;
    // chữ tạm hiện ngay khi đang nói, để người học biết micro đang nghe
    recognition.interimResults = true;
    recognition.onresult = ({ resultIndex, results }) => {
      let draft = '';
      for (let i = resultIndex; i < results.length; i++) {
        if (results[i].isFinal) onText(results[i][0].transcript.trim());
        else draft += results[i][0].transcript;
      }
      setInterim(draft);
    };
    recognition.onerror = (event) => setError(MESSAGES[event.error] ?? 'Không nghe được, thử lại hoặc gõ tay.');
    recognition.onend = () => {
      if (current.current === recognition) current.current = null;
      setListening(false);
      setInterim('');
    };
    current.current = recognition;
    setError('');
    setListening(true);
    recognition.start();
  };

  const stop = () => current.current?.stop();

  const toggle = () => (current.current ? stop() : start());

  return { supported, listening, interim, error, start, toggle, stop };
}
