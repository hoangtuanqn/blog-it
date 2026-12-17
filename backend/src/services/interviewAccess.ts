import crypto from 'crypto';
import { INTERVIEW } from '~/config/constants';

/** Vị trí các câu miễn phí của một đề: đủ 20% (làm tròn lên), rải đều theo cấp độ, không đổi giữa các lần import. */
export function freePositions(questions: { position: number; level: string }[]) {
  const sorted = [...questions].sort(
    (a, b) => INTERVIEW.levels.indexOf(a.level) - INTERVIEW.levels.indexOf(b.level) || a.position - b.position,
  );
  const count = Math.ceil(sorted.length * INTERVIEW.freeRatio);
  return new Set(Array.from({ length: count }, (_, i) => sorted[Math.floor((i * sorted.length) / count)].position));
}

/** Đoạn mở đầu được lộ của câu khóa: chỉ lấy văn bản trước khối code đầu tiên. */
export function teaser(answer: string) {
  const prose = answer
    .split(/```[\s\S]*?(?:```|$)/)
    .map((part) => part.trim())
    .find(Boolean);
  const paragraph = (prose ?? '').split('\n\n')[0];
  const limit = Math.min(
    Math.max(Math.round(answer.length * INTERVIEW.teaserRatio), INTERVIEW.teaserMin),
    INTERVIEW.teaserMax,
  );
  // đoạn đầu ngắn hơn giới hạn thì vẫn cắt một nửa, để câu ngắn không bị lộ trọn
  const cut = Math.min(limit, Math.ceil(paragraph.length / 2) + INTERVIEW.teaserMin / 2, Math.ceil(answer.length / 2));
  return `${paragraph.slice(0, cut).replace(/\s+\S*$/, '')}…`;
}

const sign = (value: string, secret: string) => crypto.createHmac('sha256', secret).update(value).digest('base64url');

export const meterDay = (now = new Date()) => now.toLocaleDateString('sv-SE', { timeZone: 'Asia/Ho_Chi_Minh' });

/** Các câu khóa đã mở trong ngày; cookie sai chữ ký hoặc của ngày khác coi như rỗng. */
export function readMeter(cookie: string | undefined, secret: string, day = meterDay()): number[] {
  const [date, ids, signature] = (cookie ?? '').split('|');
  if (date !== day || !ids || signature !== sign(`${date}|${ids}`, secret)) return [];
  return ids.split('.').map(Number);
}

export function writeMeter(ids: number[], secret: string, day = meterDay()) {
  const value = `${day}|${ids.join('.')}`;
  return `${value}|${sign(value, secret)}`;
}

export const meterAllows = (seen: number[], id: number) => seen.includes(id) || seen.length < INTERVIEW.meterPerDay;
