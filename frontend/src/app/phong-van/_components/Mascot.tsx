export type Mood = 'talking' | 'idle' | 'listening' | 'thinking' | 'happy' | 'sassy' | 'shocked';

const ink = '#2a1c14';
const skin = '#f1c7a0';
const hair = '#2f241f';

// mỗi tâm trạng chỉ đổi lông mày, mắt và miệng
const FACES: Record<Mood, { brows: string; mouth: string; lids: number; pupil: number }> = {
  talking: { brows: 'M62 67q10-7 20 0 M118 67q10-7 20 0', mouth: 'M88 123q12 22 24 0z', lids: 0, pupil: 7 },
  idle: { brows: 'M62 70q10-6 20 0 M118 70q10-6 20 0', mouth: 'M88 126q12 9 24 0', lids: 0, pupil: 6 },
  listening: { brows: 'M62 66q10-7 20-1 M118 65q10-6 20 1', mouth: 'M92 127q8 5 16 0', lids: 0, pupil: 8 },
  thinking: { brows: 'M62 72l20-2 M118 62q10-6 20 2', mouth: 'M90 130q12-4 22 1', lids: 5, pupil: 5 },
  happy: { brows: 'M62 66q10-8 20 0 M118 66q10-8 20 0', mouth: 'M82 121q18 28 36 0z', lids: 0, pupil: 7 },
  sassy: { brows: 'M62 70l20 1 M118 62q10-7 20 0', mouth: 'M90 129h22', lids: 7, pupil: 5 },
  shocked: { brows: 'M62 63q10-7 20 0 M118 63q10-7 20 0', mouth: 'M100 122a7 8 0 1 0 0.1 0z', lids: 0, pupil: 4 },
};

/** Người phỏng vấn: một Tech Lead đeo kính, khoác blazer. */
export function Mascot({ mood, className = '' }: { mood: Mood; className?: string }) {
  const face = FACES[mood];
  return (
    <svg viewBox="0 0 200 200" className={`mascot mascot-${mood} ${className}`} aria-hidden="true">
      <path d="M26 200c4-40 30-54 74-54s70 14 74 54z" fill="#22304a" />
      <path d="M76 148l24 52 24-52-24-6z" fill="#fff" />
      <path d="M84 136h32v14l-16 14-16-14z" fill={skin} />
      <path d="M78 146l22 18-14 10-12-24z M122 146l-22 18 14 10 12-24z" fill="#e8eef5" />
      <path d="M95 165h10l6 35H89z" fill="#0f7490" />
      <path d="M74 149l26 51H78l-18-44z M126 149l-26 51h22l18-44z" fill="#2d3e5f" />
      <g className="mascot-head">
        <circle cx="46" cy="96" r="11" fill={skin} />
        <circle cx="154" cy="96" r="11" fill={skin} />
        <path d="M48 82c0-38 22-56 52-56s52 18 52 56v18c0 32-24 54-52 54s-52-22-52-54z" fill={skin} />
        <path
          d="M46 90c-6-46 20-72 56-72 34 0 58 20 52 68l-8-2c0-16-4-24-10-30-18 12-50 12-70 2-8 8-12 18-12 32z"
          fill={hair}
        />
        <g className="mascot-eyes">
          <ellipse cx="72" cy="91" rx="10" ry="8" fill="#fff" />
          <ellipse cx="128" cy="91" rx="10" ry="8" fill="#fff" />
          <circle className="mascot-pupil" cx="72" cy="91" r={face.pupil * 0.7} fill={ink} />
          <circle className="mascot-pupil" cx="128" cy="91" r={face.pupil * 0.7} fill={ink} />
        </g>
        {face.lids > 0 && (
          <path d={`M61 ${80 + face.lids}h22v-12h-22z M117 ${80 + face.lids}h22v-12h-22z`} fill={skin} />
        )}
        <g fill="none" stroke={ink} strokeLinecap="round">
          <path d="M56 80h32v16q0 7-7 7H63q-7 0-7-7z M112 80h32v16q0 7-7 7h-18q-7 0-7-7z" strokeWidth="3" />
          <path d="M88 86q12-6 24 0 M56 85l-9 4 M144 85l9 4" strokeWidth="3" />
          <path d={face.brows} strokeWidth="5" />
          <path d="M101 98l-4 14h7" stroke="#c99670" strokeWidth="3" strokeLinejoin="round" />
        </g>
        <path d="M66 118c4 24 18 36 34 36s30-12 34-36c-8 14-18 24-34 24s-26-10-34-24z" fill={hair} opacity="0.18" />
        <path
          className="mascot-mouth"
          d={face.mouth}
          fill={mood === 'happy' || mood === 'shocked' || mood === 'talking' ? '#7a2e35' : 'none'}
          stroke={ink}
          strokeWidth="3.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </g>
    </svg>
  );
}
