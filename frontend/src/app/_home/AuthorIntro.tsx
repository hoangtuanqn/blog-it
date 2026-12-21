import { AUTHOR } from '@/config/site';
import { Avatar } from '@/components/ui/Avatar';

export function AuthorIntro() {
  return (
    <section aria-label="Về tác giả" className="flex gap-4 items-start">
      <Avatar className="w-14 h-14" />
      <div>
        <p className="font-display text-lg font-semibold">Chào, mình là Tuấn</p>
        <p className="mt-1 text-sm text-muted leading-relaxed">{AUTHOR.bio}</p>
      </div>
    </section>
  );
}
