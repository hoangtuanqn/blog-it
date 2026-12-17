import { useCallback, useEffect, useState, useSyncExternalStore } from 'react';

// ưu tiên giọng tự nhiên (Edge, Google) hơn giọng máy cài sẵn
function viVoice() {
  if (!('speechSynthesis' in window)) return undefined;
  const voices = speechSynthesis.getVoices().filter((voice) => voice.lang.toLowerCase().startsWith('vi'));
  return voices.find((voice) => /natural|online|google/i.test(voice.name)) ?? voices[0];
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
  const hasVoice = useSyncExternalStore(
    subscribe,
    () => Boolean(viVoice()),
    () => true,
  );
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
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.voice = voice;
      utterance.lang = voice.lang;
      utterance.rate = 1.05;
      utterance.pitch = 1.15;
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

  return { hasVoice, speaking, speak, cancel };
}
