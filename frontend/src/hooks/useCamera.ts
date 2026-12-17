import { useEffect, useState } from 'react';

/** Camera chỉ để người dùng tự nhìn mình như gọi video thật: không ghi, không gửi đi đâu. */
export function useCamera() {
  const [on, setOn] = useState(false);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!on) return;
    let opened: MediaStream | undefined;
    let closed = false;
    const close = () => opened?.getTracks().forEach((track) => track.stop());
    navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user' } }).then(
      (media) => {
        opened = media;
        if (closed) close();
        else setStream(media);
      },
      () => {
        setError('Chưa mở được camera. Bạn vẫn phỏng vấn bình thường khi tắt camera.');
        setOn(false);
      },
    );
    return () => {
      closed = true;
      close();
      setStream(null);
    };
  }, [on]);

  const toggle = () => {
    setError('');
    setOn((value) => !value);
  };

  return { on, stream, error, toggle };
}
