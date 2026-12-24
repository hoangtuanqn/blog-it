import { FEEDBACK } from '~/config/constants';

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export type Feedback = {
  kind: 'review' | 'report';
  sessionId: string;
  questionId: number;
  label: string;
  rating: number | null;
  score: number | null;
  reason: string;
  message: string;
};

/** Trả về chuỗi là lý do từ chối. */
export function parseFeedback(body: Record<string, unknown> | undefined): Feedback | string {
  const kind = body?.kind;
  if (kind !== 'review' && kind !== 'report') return 'Loại phản hồi không hợp lệ';
  const sessionId = String(body!.sessionId ?? '');
  if (!UUID.test(sessionId)) return 'Buổi phỏng vấn không hợp lệ';
  const message = String(body!.message ?? '').trim();
  if (message.length > FEEDBACK.messageMax) return `Nội dung tối đa ${FEEDBACK.messageMax} ký tự`;
  const label = String(body!.label ?? '').slice(0, FEEDBACK.labelMax);
  if (kind === 'review') {
    const rating = Number(body!.rating);
    if (!Number.isInteger(rating) || rating < 1 || rating > 5) return 'Bạn chọn từ 1 đến 5 sao';
    const score = typeof body!.score === 'number' && body!.score >= 0 && body!.score <= 10 ? body!.score : null;
    return { kind, sessionId, questionId: 0, label, rating, score, reason: '', message };
  }
  const reason = String(body!.reason ?? '');
  if (!FEEDBACK.reasons.includes(reason)) return 'Bạn chọn một loại lỗi';
  if (reason === 'other' && !message) return 'Bạn mô tả lỗi giúp mình';
  const questionId = Number(body!.questionId) || 0;
  if (!Number.isSafeInteger(questionId) || questionId < 0 || questionId > 2147483647) return 'Câu hỏi không hợp lệ';
  return { kind, sessionId, questionId, label, rating: null, score: null, reason, message };
}
