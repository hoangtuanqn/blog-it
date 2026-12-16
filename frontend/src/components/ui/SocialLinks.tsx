import { FaFacebookF, FaGithub, FaLinkedinIn, FaRss } from "react-icons/fa6";
import { SOCIAL } from "@/lib/site";

const ITEMS = [
  { key: "github", label: "GitHub", Icon: FaGithub },
  { key: "linkedin", label: "LinkedIn", Icon: FaLinkedinIn },
  { key: "facebook", label: "Facebook", Icon: FaFacebookF },
] as const;

/** Icon mạng xã hội quen thuộc + RSS. Chỉ hiện icon đã khai báo URL trong lib/site.ts. */
export function SocialLinks({ className = "" }: { className?: string }) {
  const btn = "w-11 h-11 sm:w-9 sm:h-9 grid place-items-center rounded-md border border-line text-muted transition hover:border-accent hover:text-accent";
  return (
    <div className={`flex gap-2 ${className}`}>
      {ITEMS.filter((i) => SOCIAL[i.key]).map(({ key, label, Icon }) => (
        <a key={key} href={SOCIAL[key]} aria-label={label} target="_blank" rel="noopener noreferrer me" className={btn}>
          <Icon size={16} aria-hidden />
        </a>
      ))}
      <a href="/feed.xml" aria-label="RSS" className={btn}>
        <FaRss size={16} aria-hidden />
      </a>
    </div>
  );
}
