const STEPS = [
  ['Đọc câu hỏi', 'Như đang ngồi trước người phỏng vấn.'],
  ['Nói to câu trả lời', 'Vấp ở đâu là biết mình hổng ở đó.'],
  ['So với đáp án mẫu', 'Bổ sung ý thiếu, rồi sang câu kế.'],
];

const ink = { fill: 'none', stroke: 'currentColor', strokeLinecap: 'round', strokeLinejoin: 'round' } as const;

/** Cách luyện, vẽ tay cho cùng nét với gạch chân ở tiêu đề. */
export function HowToPractice() {
  return (
    <ol className="mx-auto max-w-sm">
      {STEPS.map(([title, text], i) => (
        // bước giữa lệch sang phải để mắt đi theo đường zic zac
        <li key={title} className={i === 1 ? 'md:translate-x-10' : ''}>
          <div className="flex items-center gap-5">
            <span className="relative grid h-16 w-16 shrink-0 place-items-center font-display text-2xl font-extrabold">
              <svg viewBox="0 0 64 64" className="absolute inset-0 text-sun" aria-hidden="true">
                <path {...ink} strokeWidth="3" d="M40 6C22 1 5 14 5 32s14 28 29 27 26-13 25-29S46 6 27 9" />
              </svg>
              {i + 1}
            </span>
            <div>
              <h2 className="font-display text-xl font-bold">{title}</h2>
              <p className="mt-1 text-white/70">{text}</p>
            </div>
          </div>
          {i < STEPS.length - 1 && (
            <svg viewBox="0 0 60 56" className={`ml-6 h-14 text-sun/70 ${i ? '-scale-x-100' : ''}`} aria-hidden="true">
              <path {...ink} strokeWidth="2.5" d="M8 6C6 30 22 40 44 46" />
              <path {...ink} strokeWidth="2.5" d="M34 50l11-4-7-9" />
            </svg>
          )}
        </li>
      ))}
    </ol>
  );
}
