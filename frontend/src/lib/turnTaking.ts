/** Ngưỡng của cuộc trò chuyện; level là âm lượng micro 0..1. */
export const TURN = {
  tickMs: 100,
  speech: 0.12,
  // cao hơn speech để tiếng loa vọng lại không tự cắt lời người phỏng vấn
  barge: 0.25,
  bargeMs: 400,
  minSpeechMs: 600,
  silenceMs: 2500,
};

export const newTurn = () => ({ spoken: 0, quiet: 0, loud: 0 });

/**
 * Giọng người rung theo chu kỳ (cao độ 70–500 Hz), còn gió, quạt, tiếng gõ thì không.
 * Đo bằng độ giống nhau của đoạn tiếng với chính nó khi dịch đi một chu kỳ (tự tương quan).
 */
export function isVoiced(samples: Float32Array, sampleRate: number) {
  const first = Math.floor(sampleRate / 500);
  const last = Math.ceil(sampleRate / 70);
  const size = samples.length - last;
  // phải qua một lần tương quan âm rồi mới tìm đỉnh, không thì tiếng ù chậm cũng giống chính nó
  let dipped = false;
  for (let lag = 1; lag <= last; lag++) {
    let both = 0;
    let head = 0;
    let tail = 0;
    for (let i = 0; i < size; i++) {
      both += samples[i] * samples[i + lag];
      head += samples[i] * samples[i];
      tail += samples[i + lag] * samples[i + lag];
    }
    const alike = both / Math.sqrt(head * tail || 1);
    if (alike < 0) dipped = true;
    else if (dipped && lag >= first && alike > 0.5) return true;
  }
  return false;
}

/** Gọi mỗi tickMs: 'barge' là người dùng chen ngang, 'send' là đã nói xong. */
export function step(turn: ReturnType<typeof newTurn>, level: number, aiSpeaking: boolean) {
  const { tickMs } = TURN;
  if (aiSpeaking) {
    // trừ dần thay vì về 0, vì giữa các âm tiết có nhịp hụt
    turn.loud = level >= TURN.barge ? turn.loud + tickMs : Math.max(0, turn.loud - tickMs);
    if (turn.loud < TURN.bargeMs) return null;
    Object.assign(turn, { spoken: turn.loud, quiet: 0, loud: 0 });
    return 'barge';
  }
  if (level >= TURN.speech) {
    turn.spoken += tickMs;
    turn.quiet = 0;
    return null;
  }
  turn.quiet += tickMs;
  if (turn.quiet < TURN.silenceMs) return null;
  const spoke = turn.spoken >= TURN.minSpeechMs;
  // tiếng động ngắn không được cộng dồn thành câu trả lời
  turn.spoken = 0;
  return spoke ? 'send' : null;
}

/** Tách phần đang hỏi (để hiện to) khỏi lời nhận xét; không có dấu hỏi thì cả đoạn là câu hỏi. */
export function splitQuestion(text: string) {
  const sentences = text.split(/(?<=[.!?])\s+/);
  const ask = sentences.filter((sentence) => sentence.endsWith('?'));
  if (!ask.length) return { rest: '', ask: text };
  return { rest: sentences.filter((sentence) => !sentence.endsWith('?')).join(' '), ask: ask.join(' ') };
}
