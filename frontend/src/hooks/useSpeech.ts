import { useCallback, useEffect, useState, useSyncExternalStore } from 'react';
import { SPEECH_RATE, STORAGE_KEYS } from '@/config/constants';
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

// một thẻ audio dùng chung: iOS chỉ cho phát trên thẻ đã được chính cú bấm mở khóa
let player: HTMLAudioElement | undefined;
let stopAudio: (() => void) | undefined;
const SILENCE = 'data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAIA+AAACABAAZGF0YQAAAAA=';

/** Phải gọi ngay trong cú bấm: iOS chỉ cho đọc sau khi người dùng đã chạm. */
export function unlockSpeech() {
  player ??= new Audio();
  player.src = SILENCE;
  player.play().catch(() => {});
  if ('speechSynthesis' in window) speechSynthesis.speak(new SpeechSynthesisUtterance(''));
}

/** Phát file tiếng; false là không phát được. */
function play(src: string, onProgress?: (done: number) => void) {
  return new Promise<boolean>((resolve) => {
    const audio = (player ??= new Audio());
    const timer = setInterval(() => {
      if (audio.duration > 0 && Number.isFinite(audio.duration)) onProgress?.(audio.currentTime / audio.duration);
    }, 80);
    const done = (played: boolean) => {
      clearInterval(timer);
      audio.onended = audio.onerror = null;
      stopAudio = undefined;
      resolve(played);
    };
    stopAudio?.();
    // phải đặt trước src: nạp file mới thì tốc độ quay về mặc định; cao độ giọng được giữ nguyên
    audio.defaultPlaybackRate = SPEECH_RATE;
    audio.src = src;
    audio.onended = () => done(true);
    audio.onerror = () => done(false);
    stopAudio = () => {
      audio.pause();
      done(true);
    };
    audio.play().catch(() => done(false));
  });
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
    stopAudio?.();
    if ('speechSynthesis' in window) speechSynthesis.cancel();
  }, []);
  useEffect(() => cancel, [cancel]);

  const speak = useCallback(async (text: string, muted: boolean, src?: string, onProgress?: (done: number) => void) => {
    if (src && !muted) {
      setSpeaking(true);
      const played = await play(src, onProgress);
      setSpeaking(false);
      // file tiếng hỏng thì rơi xuống giọng của trình duyệt
      if (played) return;
    }
    await new Promise<void>((resolve) => {
      const voice = viVoice();
      // không có giọng Việt thì thôi đọc (giọng Anh đọc tiếng Việt không nghe nổi), chỉ chờ người dùng kịp đọc chữ
      if (muted || !voice) {
        // không đọc thì chữ vẫn chạy trong lúc chờ người dùng đọc
        const wait = Math.min(1000 + text.length * 30, 4000);
        const began = Date.now();
        const timer = setInterval(() => onProgress?.((Date.now() - began) / wait), 80);
        return void setTimeout(() => {
          clearInterval(timer);
          resolve();
        }, wait);
      }
      speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(pronounce(text));
      utterance.voice = voice;
      utterance.lang = voice.lang;
      utterance.rate = SPEECH_RATE;
      utterance.volume = 1;
      // vài trình duyệt không bắn onend, nên có hạn chót theo độ dài câu
      const deadline = setTimeout(done, 3000 + text.length * 120);
      function done() {
        clearTimeout(deadline);
        clearInterval(estimate);
        setSpeaking(false);
        resolve();
      }
      utterance.onboundary = (event) => onProgress?.(event.charIndex / utterance.text.length);
      // giọng không báo vị trí từng từ thì ước lượng theo thời gian
      const began = Date.now();
      let precise = false;
      const estimate = setInterval(() => {
        if (!precise) onProgress?.((Date.now() - began) / (text.length * 70));
      }, 80);
      utterance.addEventListener('boundary', () => (precise = true));
      utterance.onend = done;
      utterance.onerror = done;
      setSpeaking(true);
      speechSynthesis.speak(utterance);
    });
  }, []);

  return { hasVoice, voices, chosen, choose, speaking, speak, cancel };
}
