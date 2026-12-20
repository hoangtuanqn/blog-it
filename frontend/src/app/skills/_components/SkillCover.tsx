import { CategoryIcon } from '@/app/kho-repo/_components/CategoryIcon';
import type { SkillCard } from '@/lib/types';

// nền đậm theo nhóm để lưới thẻ không thành một mảng cùng màu; chữ trắng đọc được trên mọi màu
const TINTS: Record<string, string> = {
  design: '#6d28d9',
  coding: '#0f766e',
  browser: '#1d4ed8',
  data: '#4338ca',
  devops: '#334155',
  security: '#9f1239',
  docs: '#075985',
  marketing: '#a21caf',
  media: '#be185d',
  science: '#166534',
  meta: '#063a49',
  other: '#3f3f46',
};

/** Bìa dựng bằng CSS: nhiều skill chung một repo nên ảnh GitHub sẽ lặp y hệt nhau. */
export function SkillCover({ skill, className = '' }: { skill: SkillCard; className?: string }) {
  return (
    <div
      aria-hidden="true"
      style={{ backgroundColor: TINTS[skill.category] ?? TINTS.other }}
      className={`flex aspect-[5/2] w-full items-center justify-between overflow-hidden px-5 text-white ${className}`}
    >
      {/* eslint-disable-next-line @next/next/no-img-element -- ảnh đại diện lấy thẳng từ GitHub */}
      <img
        src={`https://github.com/${skill.source.split('/')[0]}.png?size=112`}
        alt=""
        width={56}
        height={56}
        loading="lazy"
        className="size-14 rounded-2xl bg-white"
      />
      <span className="text-white/35 [&>svg]:size-20">
        <CategoryIcon name={skill.category} />
      </span>
    </div>
  );
}
