import { GRADING } from '~/config/constants';

export interface Scored {
  questionId: number;
  score: number;
  /** Giây kể từ 1970 */
  at: number;
}

// ngày theo giờ Việt Nam, để "mai" bắt đầu lúc nửa đêm
const dayOf = (at: number) => Math.floor((at + 7 * 3600) / 86400);

/**
 * Câu cần ôn hôm nay, trễ lâu nhất đứng đầu. Chưa đạt thì mai ôn lại; đạt thì 3 ngày, đạt tiếp thì 7 ngày, đạt ba ngày
 * liền nhau trong lịch ôn thì thôi.
 */
export function dueQuestions(attempts: Scored[], now: number) {
  // mỗi ngày chỉ tính lần chấm cuối, chấm đi chấm lại trong một buổi không đẩy lịch xa thêm
  const history = new Map<number, Map<number, number>>();
  for (const { questionId, score, at } of [...attempts].sort((a, b) => a.at - b.at)) {
    if (!history.has(questionId)) history.set(questionId, new Map());
    history.get(questionId)!.set(dayOf(at), score);
  }

  const due: { questionId: number; late: number }[] = [];
  for (const [questionId, days] of history) {
    let streak = 0;
    let last = 0;
    for (const [day, score] of days) {
      streak = score >= GRADING.passScore ? streak + 1 : 0;
      last = day;
    }
    if (streak >= 3) continue;
    const late = dayOf(now) - last - [1, 3, 7][streak];
    if (late >= 0) due.push({ questionId, late });
  }
  return due.sort((a, b) => b.late - a.late).map((item) => item.questionId);
}
