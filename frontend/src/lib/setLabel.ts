// nhiều chủ đề có đề trùng tên (“Hành vi”, “Git”), nên đứng một mình thì người tìm không biết là của ngành nào
export function setLabel(topic: string, set: string) {
  return ` ${set} `.includes(` ${topic} `) ? set : `${topic} - ${set}`;
}

// tên nói về kỹ năng chứ không phải công nghệ: luôn phải kèm chủ đề, viết thường cho liền câu
const GENERIC: Record<string, string> = { 'Hành vi': 'hành vi', 'Thiết kế hệ thống': 'thiết kế hệ thống' };
// “Go” đứng một mình dễ đọc nhầm, người tìm cũng gõ “golang”
const ALIAS: Record<string, string> = { Go: 'Golang' };

/** Phần chính của title “Câu hỏi phỏng vấn …”. */
export function setSubject(topics: { name: string; sets: { name: string }[] }[], topic: string, set: string) {
  if (GENERIC[set]) return `${GENERIC[set]} ${topic}`;
  const name = ALIAS[set] ?? set;
  const shared = topics.filter((entry) => entry.sets.some((other) => other.name === set)).length > 1;
  return shared ? `${name} cho ${topic}` : name;
}

export function setTitle(subject: string, total: number) {
  const count = total < 10 ? '' : `: ${total} câu`;
  return `Câu hỏi phỏng vấn ${subject}${count} kèm đáp án`;
}
