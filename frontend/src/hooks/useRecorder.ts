import { useEffect, useRef, useState } from 'react';

// đủ to thì coi là đang nói
const LOUD = 0.04;

type Session = {
  recorder: MediaRecorder;
  context: AudioContext;
  timer: ReturnType<typeof setInterval>;
  chunks: Blob[];
};

const release = ({ recorder, context, timer }: Session) => {
  clearInterval(timer);
  recorder.stream.getTracks().forEach((track) => track.stop());
  void context.close();
};

/** Ghi âm câu trả lời. Đã nghe tiếng nói rồi im quá silenceMs thì gọi onSilence một lần. */
export function useRecorder(silenceMs: number, onSilence: () => void) {
  const [recording, setRecording] = useState(false);
  const [level, setLevel] = useState(0);
  const [error, setError] = useState('');
  const session = useRef<Session | null>(null);
  // tăng khi dừng hoặc rời trang, để micro được cấp muộn không tự bật lại
  const wanted = useRef(0);
  const silent = useRef(onSilence);
  useEffect(() => {
    silent.current = onSilence;
  });

  const start = async () => {
    if (session.current) return;
    const current = ++wanted.current;
    setError('');
    let stream: MediaStream;
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } });
    } catch {
      setError('Chưa dùng được micro. Cho phép micro ở cạnh thanh địa chỉ rồi bấm ghi âm lại.');
      return;
    }
    if (current !== wanted.current || session.current) {
      stream.getTracks().forEach((track) => track.stop());
      return;
    }
    const context = new AudioContext();
    const analyser = context.createAnalyser();
    context.createMediaStreamSource(stream).connect(analyser);
    const samples = new Float32Array(analyser.fftSize);
    // 32 kbps đủ cho giọng nói, 2 phút chưa tới 500 KB
    const recorder = new MediaRecorder(stream, { audioBitsPerSecond: 32_000 });
    const chunks: Blob[] = [];
    recorder.ondataavailable = (event) => chunks.push(event.data);
    recorder.start();
    let lastLoud = 0;
    const timer = setInterval(() => {
      analyser.getFloatTimeDomainData(samples);
      const rms = Math.sqrt(samples.reduce((sum, value) => sum + value * value, 0) / samples.length);
      setLevel(Math.min(1, rms * 8));
      if (rms > LOUD) lastLoud = Date.now();
      else if (lastLoud && Date.now() - lastLoud > silenceMs) {
        lastLoud = 0;
        silent.current();
      }
    }, 100);
    session.current = { recorder, context, timer, chunks };
    setRecording(true);
  };

  /** Dừng và trả đoạn vừa ghi; chưa ghi gì thì null. */
  const stop = () => {
    wanted.current++;
    const active = session.current;
    if (!active) return Promise.resolve(null);
    session.current = null;
    setRecording(false);
    setLevel(0);
    return new Promise<Blob>((resolve) => {
      active.recorder.onstop = () => {
        release(active);
        resolve(new Blob(active.chunks, { type: active.recorder.mimeType }));
      };
      active.recorder.stop();
    });
  };

  useEffect(
    () => () => {
      wanted.current++;
      if (session.current) release(session.current);
      session.current = null;
    },
    [],
  );

  return { recording, level, error, start, stop };
}
