import type { MetadataRoute } from 'next';
import { absUrl } from '@/lib/seo';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: '*', allow: '/', disallow: ['/saved', '/api', '/tai-khoan', '/danh-cho-ban', '/admin'] },
    sitemap: absUrl('/sitemap.xml'),
  };
}
