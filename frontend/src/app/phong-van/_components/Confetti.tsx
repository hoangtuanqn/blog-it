const COLORS = ['bg-sun', 'bg-accent', 'bg-emerald-500', 'bg-rose-500', 'bg-sky-500'];

// tính theo số thứ tự thay vì ngẫu nhiên, để mỗi lần render ra cùng một kết quả
const PIECES = Array.from({ length: 60 }, (_, i) => ({
  left: (i * 37) % 100,
  delay: (i % 12) * 0.07,
  duration: 2 + (i % 5) * 0.3,
  drift: ((i * 53) % 21) - 10,
  turn: 360 + ((i * 97) % 540),
  color: COLORS[i % COLORS.length],
}));

/** Pháo giấy rơi một lượt khắp màn hình rồi thôi. */
export function Confetti() {
  return (
    <div className="pointer-events-none fixed inset-0 z-50 hidden overflow-hidden motion-safe:block" aria-hidden="true">
      {PIECES.map((piece, i) => (
        <span
          key={i}
          className={`absolute -top-4 h-3 w-2 rounded-sm ${piece.color}`}
          style={
            {
              left: `${piece.left}%`,
              '--drift': `${piece.drift}vw`,
              '--turn': `${piece.turn}deg`,
              animation: `confetti ${piece.duration}s ${piece.delay}s cubic-bezier(0.3, 0.6, 0.7, 1) both`,
            } as React.CSSProperties
          }
        />
      ))}
    </div>
  );
}
