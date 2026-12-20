// shortcut: gắn tay; gỡ khỏi các chỗ dùng khi tính năng không còn mới
export function NewBadge() {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-accent/40 bg-accent/10 px-2 py-0.5 text-[0.6875rem] font-bold uppercase tracking-wider text-accent">
      <span aria-hidden="true" className="relative flex size-1.5">
        <span className="absolute inline-flex size-full animate-ping rounded-full bg-accent opacity-75 motion-reduce:animate-none" />
        <span className="relative inline-flex size-1.5 rounded-full bg-accent" />
      </span>
      Mới
    </span>
  );
}
