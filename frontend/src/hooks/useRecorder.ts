import { useEffect, useRef, useState } from 'react';
import { isVoiced, TURN } from '@/lib/turnTaking';

type Mic = { stream: MediaStream; context: AudioContext; timer: ReturnType<typeof setInterval> };

const release = ({ stream, context, timer }: Mic) => {
  clearInterval(timer);
  stream.getTracks().forEach((track) => track.stop());
  void context.close();
};

/**
 * Micro của buổi phỏng vấn: mở một lần rồi nghe suốt (để biết người dùng chen ngang hay đã nói xong),
 * còn ghi âm thì mỗi lần trả lời một bản. onLevel được gọi mỗi TURN.tickMs.
 * Không truyền onLevel (ô trả lời từng câu) thì dừng ghi là tắt micro luôn.
 */
export function useRecorder(onLevel?: (level: number) => void) {
  const [recording, setRecording] = useState(false);
  const [level, setLevel] = useState(0);
  const [error, setError] = useState('');
  const mic = useRef<Mic | null>(null);
  const opening = useRef<Promise<Mic | null> | null>(null);
  const active = useRef<{ recorder: MediaRecorder; chunks: Blob[] } | null>(null);
  // tăng khi đóng hoặc rời trang, để micro được cấp muộn không tự bật lại
  const generation = useRef(0);
  // tăng khi dừng, để lệnh ghi đang chờ micro không chạy nữa
  const wanted = useRef(0);
  const listener = useRef(onLevel);
  useEffect(() => {
    listener.current = onLevel;
  });

  const connect = async () => {
    const current = generation.current;
    setError('');
    let stream: MediaStream;
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } });
    } catch {
      setError('Chưa dùng được micro. Cho phép micro ở cạnh thanh địa chỉ rồi bấm ghi âm lại.');
      return null;
    }
    if (current !== generation.current) {
      stream.getTracks().forEach((track) => track.stop());
      return null;
    }
    const context = new AudioContext();
    const analyser = context.createAnalyser();
    // hai tầng cắt tiếng ù dưới 200 Hz (gió, xe, quạt) trước khi đo; bản ghi âm vẫn giữ nguyên tiếng gốc
    const rumble = () => new BiquadFilterNode(context, { type: 'highpass', frequency: 200 });
    context.createMediaStreamSource(stream).connect(rumble()).connect(rumble()).connect(analyser);
    const samples = new Float32Array(analyser.fftSize);
    const timer = setInterval(() => {
      analyser.getFloatTimeDomainData(samples);
      const rms = Math.sqrt(samples.reduce((sum, value) => sum + value * value, 0) / samples.length);
      const loud = Math.min(1, rms * 8);
      // to mà không phải giọng người thì coi như im
      const next = loud >= TURN.speech && !isVoiced(samples, context.sampleRate) ? 0 : loud;
      setLevel(next);
      listener.current?.(next);
    }, TURN.tickMs);
    mic.current = { stream, context, timer };
    return mic.current;
  };

  /** Xin quyền và bắt đầu nghe, chưa ghi. */
  const open = () => {
    if (mic.current) return Promise.resolve(mic.current);
    opening.current ??= connect().finally(() => (opening.current = null));
    return opening.current;
  };

  const start = async () => {
    const current = ++wanted.current;
    const ready = await open();
    if (!ready || current !== wanted.current || active.current) return;
    // 32 kbps đủ cho giọng nói, 2 phút chưa tới 500 KB
    const recorder = new MediaRecorder(ready.stream, { audioBitsPerSecond: 32_000 });
    const chunks: Blob[] = [];
    recorder.ondataavailable = (event) => chunks.push(event.data);
    recorder.start();
    active.current = { recorder, chunks };
    setRecording(true);
  };

  /** Dừng ghi và trả đoạn vừa ghi; chưa ghi gì thì null. Micro vẫn mở. */
  const stop = () => {
    const current = ++wanted.current;
    const take = active.current;
    if (!take) return Promise.resolve(null);
    active.current = null;
    setRecording(false);
    return new Promise<Blob>((resolve) => {
      take.recorder.onstop = () => {
        // đã bấm ghi lại thì giữ micro cho bản mới
        if (!listener.current && current === wanted.current) close();
        resolve(new Blob(take.chunks, { type: take.recorder.mimeType }));
      };
      take.recorder.stop();
    });
  };

  const shut = () => {
    generation.current++;
    wanted.current++;
    active.current = null;
    opening.current = null;
    if (mic.current) release(mic.current);
    mic.current = null;
  };
  const close = () => {
    shut();
    setRecording(false);
    setLevel(0);
  };

  // shut chỉ đụng tới ref nên bản của lần dựng đầu vẫn đúng
  useEffect(() => shut, []);

  return { recording, level, error, open, start, stop, close };
}
