/**
 * Chỉ số mục mà mỗi quảng cáo đứng ngay trước nó, rải đều theo độ dài bài (1/2; hoặc 1/3 và 2/3). Không đủ mục thì
 * quảng cáo còn lại nằm cuối bài (chỉ số = số mục).
 */
export function placeAds(sectionLengths: number[], count: number): number[] {
  const total = sectionLengths.reduce((sum, length) => sum + length, 0);
  const starts = sectionLengths.map((_, i) => sectionLengths.slice(0, i).reduce((sum, length) => sum + length, 0));
  const slots: number[] = [];

  for (let ad = 1; ad <= count; ad++) {
    const target = (total * ad) / (count + 1);
    const after = slots.at(-1) ?? 0;
    let best = sectionLengths.length;
    for (let i = after + 1; i < sectionLengths.length; i++) {
      if (best === sectionLengths.length || Math.abs(starts[i] - target) < Math.abs(starts[best] - target)) best = i;
    }
    slots.push(best);
  }
  return slots;
}
