import type { SkillCard } from '@/lib/types';

/** Ảnh giới thiệu của repo trên GitHub, cùng cỡ 2:1 với thẻ ở Kho repo. */
export function SkillCover({ skill, className = '' }: { skill: SkillCard; className?: string }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element -- ảnh bìa lấy thẳng từ GitHub
    <img
      src={`https://opengraph.githubassets.com/1/${skill.source}`}
      alt=""
      width={1280}
      height={640}
      loading="lazy"
      className={`aspect-[2/1] w-full bg-white object-cover ${className}`}
    />
  );
}
