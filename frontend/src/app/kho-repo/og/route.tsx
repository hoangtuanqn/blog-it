import { coverImage } from '../_components/cover';

export const dynamic = 'force-dynamic';

export function GET() {
  return coverImage(
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', fontSize: 88, fontWeight: 800 }}>
      <div>Kho repo GitHub</div>
      <div style={{ color: '#fbbf24' }}>cho dân IT</div>
    </div>,
  );
}
