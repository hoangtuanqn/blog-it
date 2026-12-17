import { Mascot, type Mood } from './Mascot';

type Props = { mood: Mood; line: string; big?: boolean };

/** Người phỏng vấn kèm bong bóng thoại; câu mới thì bong bóng bật ra lại. */
export function Interviewer({ mood, line, big }: Props) {
  return (
    <div className={`flex items-center gap-3 ${big ? 'flex-col text-center' : ''}`}>
      <Mascot key={mood} mood={mood} className={big ? 'h-28 w-28 sm:h-44 sm:w-44' : 'h-20 w-20 shrink-0'} />
      <p
        key={line}
        aria-live="polite"
        className={`relative rounded-2xl bg-white px-4 py-3 font-semibold text-slate-900 shadow-lg motion-safe:animate-[pop_.3s_ease-out] ${big ? 'max-w-sm text-base' : 'text-sm'}`}
      >
        <span
          className={`absolute h-3 w-3 rotate-45 bg-white ${big ? '-top-1.5 left-1/2 -ml-1.5' : '-left-1.5 top-1/2 -mt-1.5'}`}
          aria-hidden="true"
        />
        {line}
      </p>
    </div>
  );
}
