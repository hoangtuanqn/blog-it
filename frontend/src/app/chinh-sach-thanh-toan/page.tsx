import { legalMetadata, legalPage } from '@/lib/legalRoute';

const SLUG = 'chinh-sach-thanh-toan';
// sửa trong admin là thấy ngay, và build không cần backend
export const dynamic = 'force-dynamic';

export const generateMetadata = legalMetadata(SLUG);

export default legalPage(SLUG);
