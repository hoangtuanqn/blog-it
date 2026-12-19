/** Sao đặc bo góc, màu vàng của blog. */
export function StarIcon({ className = 'size-4' }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      className={`shrink-0 fill-sun stroke-sun stroke-2 [stroke-linejoin:round] ${className}`}
    >
      <path d="M12 3.5l2.5 5.3 5.7.8-4.1 4.1 1 5.8-5.1-2.8-5.1 2.8 1-5.8-4.1-4.1 5.7-.8z" />
    </svg>
  );
}
