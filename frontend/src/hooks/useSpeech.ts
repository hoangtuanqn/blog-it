import { useCallback, useEffect, useState, useSyncExternalStore } from 'react';
import { STORAGE_KEYS } from '@/config/constants';
import { pronounce } from '@/lib/pronounce';
import { useStorage } from './useStorage';

const viVoices = () =>
  'speechSynthesis' in window
    ? speechSynthesis.getVoices().filter((voice) => voice.lang.toLowerCase().startsWith('vi'))
    : [];

// giọng người dùng đã chọn, không thì giọng tự nhiên (Edge, Google), cuối cùng mới tới giọng máy cài sẵn
function viVoice() {
  const voices = viVoices();
  const chosen = localStorage.getItem(STORAGE_KEYS.voice);
  return (
    voices.find((voice) => voice.name === chosen) ??
    voices.find((voice) => /natural|online|google/i.test(voice.name)) ??
    voices[0]
  );
}

function subscribe(notify: () => void) {
  if (!('speechSynthesis' in window)) return () => {};
  speechSynthesis.addEventListener('voiceschanged', notify);
  return () => speechSynthesis.removeEventListener('voiceschanged', notify);
}

/** Phải gọi ngay trong cú bấm: iOS chỉ cho đọc sau khi người dùng đã chạm. */
export function unlockSpeech() {
  if ('speechSynthesis' in window) speechSynthesis.speak(new SpeechSynthesisUtterance(''));
}

/** Đọc tiếng Việt bằng giọng có sẵn của trình duyệt. */
export function useSpeech() {
  // chuỗi tên các giọng, để useSyncExternalStore so sánh được
  const names = useSyncExternalStore(
    subscribe,
    () =>
      viVoices()
        .map((voice) => voice.name)
        .join('\n'),
    () => null,
  );
  const voices = names ? names.split('\n') : [];
  // lúc dựng ở máy chủ chưa biết, coi như có để khỏi nháy cảnh báo
  const hasVoice = names !== '';
  const [chosen, choose] = useStorage(STORAGE_KEYS.voice, '');
  const [speaking, setSpeaking] = useState(false);

  const cancel = useCallback(() => {
    if ('speechSynthesis' in window) speechSynthesis.cancel();
  }, []);
  useEffect(() => cancel, [cancel]);

  const speak = useCallback((text: string, muted: boolean) => {
    return new Promise<void>((resolve) => {
      const voice = viVoice();
      // không có giọng Việt thì thôi đọc (giọng Anh đọc tiếng Việt không nghe nổi), chỉ chờ người dùng kịp đọc chữ
      if (muted || !voice) return void setTimeout(resolve, Math.min(1000 + text.length * 30, 4000));
      speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(pronounce(text));
      utterance.voice = voice;
      utterance.lang = voice.lang;
      // chậm hơn mặc định một chút và giữ cao độ gốc thì nghe rõ nhất; 1 là âm lượng tối đa
      utterance.rate = 0.95;
      utterance.volume = 1;
      // vài trình duyệt không bắn onend, nên có hạn chót theo độ dài câu
      const deadline = setTimeout(done, 3000 + text.length * 120);
      function done() {
        clearTimeout(deadline);
        setSpeaking(false);
        resolve();
      }
      utterance.onend = done;
      utterance.onerror = done;
      setSpeaking(true);
      speechSynthesis.speak(utterance);
    });
  }, []);

  return { hasVoice, voices, chosen, choose, speaking, speak, cancel };
}
