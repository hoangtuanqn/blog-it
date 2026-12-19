import { getRepo } from '@/lib/api';
import { Chip, coverImage, Star } from '../../_components/cover';

const number = new Intl.NumberFormat('vi-VN');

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
  const summary = repo.summary ?? repo.description;
  return coverImage(
    <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', flex: 1, paddingTop: 40 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 48 }}>
        <div style={{ display: 'flex', flexDirection: 'column', flex: 1 }}>
          <div style={{ fontSize: 34, color: 'rgba(255,255,255,0.75)' }}>{`${owner} /`}</div>
          <div
            style={{
              fontSize: name.length > 30 ? 50 : name.length > 18 ? 64 : 88,
              fontWeight: 800,
              lineHeight: 1.15,
              wordBreak: 'break-all',
            }}
          >
            {name}
          </div>
          <div style={{ marginTop: 20, fontSize: 32, lineHeight: 1.45, color: 'rgba(255,255,255,0.9)' }}>
            {summary.length > 130 ? `${summary.slice(0, summary.lastIndexOf(' ', 130))}…` : summary}
          </div>
        </div>
        <div
          style={{
            display: 'flex',
            width: 220,
            height: 220,
            alignItems: 'center',
            justifyContent: 'center',
            borderRadius: 40,
            background: '#fff',
            color: '#063a4a',
            fontSize: 120,
            fontWeight: 800,
            overflow: 'hidden',
          }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element -- ảnh được vẽ vào PNG, không phải trang web */}
          {picture ? <img src={picture} alt="" width={200} height={200} /> : owner[0].toUpperCase()}
        </div>
      </div>
      <div style={{ display: 'flex', gap: 18 }}>
        <Chip>
          <Star />
          {`${number.format(repo.stars)} sao`}
        </Chip>
        {repo.language ? <Chip>{repo.language}</Chip> : null}
        <Chip>{repo.categoryLabel}</Chip>
      </div>
    </div>,
  );
}
