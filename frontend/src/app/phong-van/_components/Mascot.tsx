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

/** Người phỏng vấn: một Tech Lead đeo kính, áo hoodie, tai nghe họp. */
export function Mascot({ mood, className = '' }: { mood: Mood; className?: string }) {
  const face = FACES[mood];
  return (
    <svg viewBox="0 0 200 200" className={`mascot mascot-${mood} ${className}`} aria-hidden="true">
      <path d="M22 200c3-42 32-58 78-58s75 16 78 58z" fill="#2b4a6f" />
      <path d="M66 148c4 26 20 36 34 36s30-10 34-36l-12-6H78z" fill="#3b618e" />
      <path d="M82 136h36v16q-18 22-36 0z" fill={skin} />
      <path d="M82 146q18 14 36 0v6q-18 20-36 0z" fill="#dfa982" />
      <path d="M84 168v24 M116 168v24" stroke="#e8eef5" strokeWidth="3.5" strokeLinecap="round" />
      <rect x="128" y="172" width="24" height="17" rx="3" fill="#fff" />
      <path d="M132 178h16 M132 183h10" stroke="#0f7490" strokeWidth="2.5" strokeLinecap="round" />
      <g className="mascot-head">
        <circle cx="45" cy="98" r="11" fill={skin} />
        <circle cx="155" cy="98" r="11" fill={skin} />
        <path d="M48 84c0-38 22-58 52-58s52 20 52 58v14c0 32-22 54-52 54s-52-22-52-54z" fill={skin} />
        <path
          d="M45 92C32 50 56 18 92 20c6-12 34-14 46 0 22 8 27 36 17 72l-7-3c1-17-3-27-10-33-22 10-52 9-70-4-9 8-14 20-14 37z"
          fill={hair}
        />
        <path d="M92 30q20-12 38 0" fill="none" stroke="#5a463b" strokeWidth="5" strokeLinecap="round" />
        <circle cx="65" cy="116" r="8" fill="#ef8a80" opacity="0.4" />
        <circle cx="135" cy="116" r="8" fill="#ef8a80" opacity="0.4" />
        <g className="mascot-eyes">
          <ellipse cx="73" cy="95" rx="11" ry="10" fill="#fff" />
          <ellipse cx="127" cy="95" rx="11" ry="10" fill="#fff" />
          <circle className="mascot-pupil" cx="73" cy="96" r={face.pupil * 0.9} fill={ink} />
          <circle className="mascot-pupil" cx="127" cy="96" r={face.pupil * 0.9} fill={ink} />
          <circle cx="76" cy="92" r="2.2" fill="#fff" />
          <circle cx="130" cy="92" r="2.2" fill="#fff" />
        </g>
        {face.lids > 0 && (
          <path d={`M61 ${83 + face.lids}h24v-13h-24z M115 ${83 + face.lids}h24v-13h-24z`} fill={skin} />
        )}
        <g fill="none" stroke={ink} strokeLinecap="round">
          <circle cx="73" cy="95" r="18" strokeWidth="3.5" />
          <circle cx="127" cy="95" r="18" strokeWidth="3.5" />
          <path d="M91 92q9-7 18 0 M55 92l-9-3 M145 92l9-3" strokeWidth="3.5" />
          <path d={face.brows} strokeWidth="5" />
          <path d="M97 112q3 4 7 0" stroke="#c4885f" strokeWidth="3" />
        </g>
        <path
          className="mascot-mouth"
          d={face.mouth}
          fill={mood === 'happy' || mood === 'shocked' || mood === 'talking' ? '#7a2e35' : 'none'}
          stroke={ink}
          strokeWidth="3.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {/* tai nghe họp kèm micro */}
        <path d="M42 92C36 8 164 8 158 92" fill="none" stroke="#1c2433" strokeWidth="6" />
        <rect x="33" y="84" width="17" height="30" rx="8" fill="#f8c12d" />
        <rect x="150" y="84" width="17" height="30" rx="8" fill="#f8c12d" />
        <path d="M42 112q4 28 36 24" fill="none" stroke="#1c2433" strokeWidth="4" strokeLinecap="round" />
        <rect x="74" y="131" width="14" height="10" rx="5" fill="#1c2433" />
      </g>
    </svg>
  );
}
