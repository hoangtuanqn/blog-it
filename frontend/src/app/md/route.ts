import { GET as llms } from '../llms.txt/route';

export async function GET() {
  const res = await llms();
  const body = await res.text();
  return new Response(body, {
    headers: {
      'Content-Type': 'text/markdown; charset=utf-8',
      'x-markdown-tokens': String(Math.ceil(body.length / 4)),
    },
  });
}
