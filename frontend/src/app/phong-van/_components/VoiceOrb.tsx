/** Quả cầu giọng nói: thở khi chờ, phập phồng khi người phỏng vấn nói, to theo giọng người dùng. */
type Props = { mode: 'speaking' | 'listening' | 'thinking'; level: number; className?: string };

export function VoiceOrb({ mode, level, className = 'h-48 w-48 sm:h-64 sm:w-64' }: Props) {
  return (
    <div
      aria-hidden="true"
      className="transition-transform duration-100 ease-out motion-reduce:transform-none!"
      style={{ transform: `scale(${1 + level * 0.18})` }}
    >
      <div className={`orb orb-${mode} ${className}`} />
    </div>
  );
}
