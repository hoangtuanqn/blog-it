import { CARD_CLASS } from './styles';

const JOURNEY = [
  ['Sinh viên năm 3', 'Đại học FPT', 'Đang theo học, vừa học vừa làm sản phẩm thật.'],
  ['tốt nghiệp loại xuất sắc', 'FPT Aptech', 'Nền tảng lập trình bài bản trước khi đi làm.'],
  ['Founder', 'MST Software', 'Xây dựng sản phẩm phần mềm và chia sẻ lại những gì học được.'],
];

export function JourneyCard() {
  return (
    <section className={CARD_CLASS}>
      <h2 className="font-display text-xl font-bold">Hành trình</h2>
      <ol className="mt-6">
        {JOURNEY.map(([role, place, text]) => (
          <li key={role} className="relative pl-8 pb-8 last:pb-0">
            <span className="absolute left-0 top-1.5 w-3 h-3 rounded-full bg-accent ring-4 ring-accent/20" />
            <span className="absolute left-[5px] top-5 bottom-0 w-px bg-line" />
            <p className="font-semibold">
              {role} <span className="text-muted font-normal">· {place}</span>
            </p>
            <p className="mt-1 text-sm text-muted">{text}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}
