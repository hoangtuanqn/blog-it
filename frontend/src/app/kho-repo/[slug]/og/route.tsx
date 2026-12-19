import { getRepo } from '@/lib/api';
import { coverImage } from '../../_components/cover';

// ảnh đại diện lỗi thì dùng chữ cái đầu, không để hỏng cả ảnh bìa
async function avatar(owner: string) {
  try {
    const res = await fetch(`https://github.com/${owner}.png?size=200`, {
      next: { revalidate: 86400 },
      signal: AbortSignal.timeout(5000),
    });
    const type = res.headers.get('content-type') ?? '';
    if (!res.ok || !/image\/(png|jpeg|gif)/.test(type)) return '';
    return `data:${type};base64,${Buffer.from(await res.arrayBuffer()).toString('base64')}`;
  } catch {
    return '';
  }
}

export async function GET(_: Request, { params }: { params: Promise<{ slug: string }> }) {
  const repo = await getRepo((await params).slug);
  if (!repo) return new Response('Not found', { status: 404 });
  const [owner, name] = repo.name.split('/');
  const picture = await avatar(owner);
  const oneLine = repo.name.length <= 24;
  return coverImage(
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
      <div
        style={{
          display: 'flex',
          width: 168,
          height: 168,
          alignItems: 'center',
          justifyContent: 'center',
          borderRadius: 36,
          background: '#fff',
          color: '#063a4a',
          fontSize: 96,
          fontWeight: 800,
          overflow: 'hidden',
        }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element -- ảnh được vẽ vào PNG, không phải trang web */}
        {picture ? <img src={picture} alt="" width={168} height={168} /> : owner[0].toUpperCase()}
      </div>
      <div
        style={{
          display: 'flex',
          flexDirection: oneLine ? 'row' : 'column',
          alignItems: 'center',
          marginTop: 32,
          lineHeight: 1.2,
        }}
      >
        <div style={{ fontSize: oneLine ? 76 : 36, color: '#9fc4ce' }}>{`${owner}/`}</div>
        <div
          style={{
            maxWidth: 1072,
            fontSize: oneLine ? 76 : name.length > 40 ? 36 : name.length > 30 ? 44 : name.length > 18 ? 60 : 72,
            fontWeight: 800,
            wordBreak: 'break-all',
          }}
        >
          {name}
        </div>
      </div>
      <div
        style={{
          display: 'flex',
          marginTop: 28,
          padding: '8px 28px',
          borderRadius: 999,
          border: '2px solid rgba(255,255,255,0.35)',
          fontSize: 30,
        }}
      >
        {repo.categoryLabel}
      </div>
    </div>,
  );
}
