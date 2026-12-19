import { getRepos } from '@/lib/api';
import { Chip, coverImage, Star } from '../_components/cover';

const number = new Intl.NumberFormat('vi-VN');

export const dynamic = 'force-dynamic';

export async function GET() {
  const { all, categories } = await getRepos({});
  return coverImage(
    <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', flex: 1, paddingTop: 40 }}>
      <div style={{ display: 'flex', flexDirection: 'column' }}>
        <div style={{ fontSize: 92, fontWeight: 800, lineHeight: 1.15 }}>Repo GitHub hay</div>
        <div style={{ fontSize: 92, fontWeight: 800, lineHeight: 1.15, color: '#fbbf24' }}>cho dân IT</div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginTop: 24, fontSize: 36 }}>
          <Star />
          {`${all ? `${number.format(all)} dự án` : 'Dự án'} mã nguồn mở, tóm tắt tiếng Việt`}
        </div>
      </div>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 18 }}>
        {categories.slice(0, 3).map((category) => (
          <Chip key={category.key}>{category.label}</Chip>
        ))}
      </div>
    </div>,
  );
}
