import type { Mood } from '@/app/phong-van/_components/Mascot';

// cà khịa câu trả lời, không cà khịa con người
const LINES = {
  idle: [
    'Mời bạn. Sếp đang nghe.',
    'Cứ bình tĩnh. Sếp chỉ soi từng chữ thôi.',
    'Trả lời đi, cà phê của sếp đang nguội.',
  ],
  listening: ['Ừm... nói tiếp đi.', 'Sếp đang ghi lại đấy.', 'Nghe có vẻ tự tin ha.'],
  thinking: ['Để sếp xem nào...', 'Khoan, để sếp đeo kính lại đã.', 'Đang lục lại xem bạn vừa nói gì.'],
  great: [
    'Ơ, giỏi thật. Sếp hết cớ bắt bẻ.',
    'Được đấy! Mai đi làm luôn cũng được.',
    'Sếp định chê mà không tìm ra chỗ.',
  ],
  good: [
    'Ổn. Sếp gật một cái, đừng đòi hai.',
    'Đúng rồi, nhưng chưa làm sếp đổ.',
    'Khá. Thêm một ý nữa là sếp mời cà phê.',
  ],
  meh: [
    'Sắp đúng rồi. "Sắp" thôi đó.',
    'Sếp nghe một hồi vẫn đang chờ ý chính.',
    'Nói vòng hay đấy, tiếc là chưa tới đích.',
  ],
  bad: [
    'Câu trả lời hay lắm, tiếc là cho câu hỏi khác.',
    'CV ghi "thành thạo" đúng không? Sếp hỏi lại cho chắc.',
    'Sếp suýt đánh rơi kính. Đọc lại đáp án đi nhé.',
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
