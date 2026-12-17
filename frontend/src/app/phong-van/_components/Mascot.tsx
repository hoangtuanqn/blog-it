export type Mood = 'talking' | 'idle' | 'listening' | 'thinking' | 'happy' | 'sassy' | 'shocked';

const ink = '#3b2410';

// mỗi tâm trạng chỉ đổi lông mày, mắt và miệng
const FACES: Record<Mood, { brows: string; mouth: string; lids: number; pupil: number }> = {
  talking: { brows: 'M62 67q10-7 20 0 M118 67q10-7 20 0', mouth: 'M88 123q12 22 24 0z', lids: 0, pupil: 7 },
  idle: { brows: 'M62 70q10-6 20 0 M118 70q10-6 20 0', mouth: 'M88 126q12 9 24 0', lids: 0, pupil: 6 },
  listening: { brows: 'M62 66q10-7 20-1 M118 65q10-6 20 1', mouth: 'M92 127q8 5 16 0', lids: 0, pupil: 8 },
  thinking: { brows: 'M62 72l20-2 M118 62q10-6 20 2', mouth: 'M90 130q12-4 22 1', lids: 5, pupil: 5 },
  happy: { brows: 'M62 66q10-8 20 0 M118 66q10-8 20 0', mouth: 'M82 121q18 28 36 0z', lids: 0, pupil: 7 },
  sassy: { brows: 'M62 74l20-4 M118 62q10-8 20 0', mouth: 'M88 130q14 2 26-9', lids: 11, pupil: 5 },
  shocked: { brows: 'M62 60q10-8 20 0 M118 60q10-8 20 0', mouth: 'M100 119a9 11 0 1 0 0.1 0z', lids: 0, pupil: 4 },
};

/** Sếp Mướp, người phỏng vấn của blog: mèo mướp đeo kính, thắt cà vạt. */
export function Mascot({ mood, className = '' }: { mood: Mood; className?: string }) {
  const face = FACES[mood];
  return (
    <svg viewBox="0 0 200 200" className={`mascot mascot-${mood} ${className}`} aria-hidden="true">
      <path
        className="mascot-tail"
        d="M150 178c34 2 40-30 22-44"
        fill="none"
        stroke="#e8912d"
        strokeWidth="13"
        strokeLinecap="round"
      />
      <path d="M48 200c2-38 22-56 52-56s50 18 52 56z" fill="#f4a93c" />
      <path d="M78 146l22 14 22-14 8 54H70z" fill="#fff" />
      <path d="M93 156h14l-4 9 7 30-10 8-10-8 7-30z" fill="#0f7490" />
      <g className="mascot-head">
        <path className="mascot-ear" d="M46 70L40 18l42 26z" fill="#f4a93c" />
        <path className="mascot-ear" d="M154 70l6-52-42 26z" fill="#f4a93c" />
        <path d="M49 55l-3-25 22 14z M151 55l3-25-22 14z" fill="#f8b9a0" />
        <ellipse cx="100" cy="94" rx="64" ry="56" fill="#f4a93c" />
        <path
          d="M88 40l4 16 M100 38v19 M112 40l-4 16 M38 94h16 M40 108l15-4 M162 94h-16 M160 108l-15-4"
          stroke="#d97b16"
          strokeWidth="5"
          strokeLinecap="round"
        />
        <ellipse cx="100" cy="120" rx="34" ry="24" fill="#ffe7c2" />
        <g className="mascot-eyes">
          <circle cx="72" cy="90" r="14" fill="#fff" />
          <circle cx="128" cy="90" r="14" fill="#fff" />
          <circle className="mascot-pupil" cx="72" cy="91" r={face.pupil} fill={ink} />
          <circle className="mascot-pupil" cx="128" cy="91" r={face.pupil} fill={ink} />
          <circle cx="75" cy="88" r="2" fill="#fff" />
          <circle cx="131" cy="88" r="2" fill="#fff" />
        </g>
        {face.lids > 0 && (
          <path d={`M57 ${76 + face.lids}h30v-16h-30z M113 ${76 + face.lids}h30v-16h-30z`} fill="#f4a93c" />
        )}
        <g fill="none" stroke={ink} strokeWidth="3.5" strokeLinecap="round">
          <circle cx="72" cy="90" r="19" />
          <circle cx="128" cy="90" r="19" />
          <path d="M91 88q9-6 18 0" />
          <path d={face.brows} strokeWidth="4.5" />
        </g>
        <path d="M94 108h12l-6 7z" fill="#d9536a" />
        <path
          className="mascot-mouth"
          d={face.mouth}
          fill={mood === 'happy' || mood === 'shocked' || mood === 'talking' ? '#8c2f39' : 'none'}
          stroke={ink}
          strokeWidth="3.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M66 118H34 M67 126l-30 9 M134 118h32 M133 126l30 9"
          stroke={ink}
          strokeWidth="1.8"
          strokeLinecap="round"
          opacity="0.5"
        />
      </g>
    </svg>
  );
}
