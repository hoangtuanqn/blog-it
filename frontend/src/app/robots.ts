import type { MetadataRoute } from "next";
import { absUrl } from "@/lib/seo";

// Cho phép mọi crawler (kể cả bot AI), chỉ chặn trang cá nhân và API. Không cần luật riêng từng bot.
export default function robots(): MetadataRoute.Robots {
  return { rules: { userAgent: "*", allow: "/", disallow: ["/saved", "/api", "/tai-khoan", "/danh-cho-ban", "/admin"] }, sitemap: absUrl("/sitemap.xml") };
}
