import type { Mood } from '@/app/phong-van/_components/Mascot';

// nghiêm túc như một Tech Lead: nhận xét câu trả lời, không nhận xét con người
const LINES = {
  idle: ['Mời bạn trả lời.', 'Bạn cứ bình tĩnh trình bày.', 'Bạn bắt đầu khi đã sẵn sàng.'],
  listening: ['Mình đang nghe.', 'Bạn nói tiếp nhé.', 'Mình đang ghi lại.'],
  thinking: ['Mình xem lại câu trả lời.', 'Bạn chờ mình một chút.', 'Mình đang đối chiếu các ý.'],
  great: ['Câu trả lời đầy đủ và chính xác.', 'Rất tốt, bạn nắm chắc phần này.', 'Lập luận rõ ràng, đúng trọng tâm.'],
  good: [
    'Đạt yêu cầu. Bạn có thể bổ sung thêm chi tiết.',
    'Ý chính đúng, còn thiếu một vài điểm.',
    'Khá tốt. Thử nêu thêm ví dụ thực tế.',
  ],
  meh: ['Bạn đã chạm tới vấn đề nhưng chưa đủ ý.', 'Câu trả lời còn chung chung.', 'Bạn nên đi thẳng vào ý chính hơn.'],
  bad: [
    'Câu trả lời chưa đúng trọng tâm.',
    'Phần này bạn cần ôn lại.',
    'Bạn đọc lại đáp án rồi thử trả lời lần nữa nhé.',
  ],
};

export type Line = keyof typeof LINES;

export const say = (kind: Line, seed = 0) => LINES[kind][Math.floor(Math.abs(seed)) % LINES[kind].length];

export function reaction(score: number): { mood: Mood; kind: Line } {
  if (score >= 9) return { mood: 'happy', kind: 'great' };
  if (score >= 7) return { mood: 'happy', kind: 'good' };
  if (score >= 4) return { mood: 'sassy', kind: 'meh' };
  return { mood: 'shocked', kind: 'bad' };
}
