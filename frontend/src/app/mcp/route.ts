import { WebStandardStreamableHTTPServerTransport } from '@modelcontextprotocol/sdk/server/webStandardStreamableHttp.js';
import { createMcpServer } from '@/lib/mcpServer';
import { isRateLimited } from '@/lib/rateLimit';
import { MCP } from '@/config/constants';

export const dynamic = 'force-dynamic';

const methodNotAllowed = () => new Response('Method Not Allowed', { status: 405, headers: { Allow: 'POST' } });

// nginx ghi đè X-Real-IP bằng IP kết nối thật; CF-Connecting-IP/X-Forwarded-For do client gửi nên giả được
const clientIp = (req: Request) => req.headers.get('x-real-ip') ?? 'unknown';

// content-length có thể vắng (chunked), nên đếm byte thật khi đọc
async function readBodyWithin(req: Request, maxBytes: number): Promise<string | null> {
  const reader = req.body?.getReader();
  if (!reader) return '';
  const chunks: Uint8Array[] = [];
  let total = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    total += value.byteLength;
    if (total > maxBytes) {
      await reader.cancel();
      return null;
    }
    chunks.push(value);
  }
  return Buffer.concat(chunks).toString('utf8');
}

export async function POST(req: Request) {
  if (isRateLimited(clientIp(req), MCP.rateLimit, MCP.rateLimitMaxKeys)) {
    return new Response('Too Many Requests', { status: 429, headers: { 'Retry-After': '60' } });
  }

  const raw = await readBodyWithin(req, MCP.maxBodyBytes);
  if (raw === null) return new Response('Payload Too Large', { status: 413 });

  let parsedBody: unknown;
  try {
    parsedBody = JSON.parse(raw);
  } catch {
    return Response.json(
      { jsonrpc: '2.0', id: null, error: { code: -32700, message: 'Parse error' } },
      { status: 400 },
    );
  }

  const server = createMcpServer();
  const transport = new WebStandardStreamableHTTPServerTransport({
    sessionIdGenerator: undefined,
    enableJsonResponse: true,
  });
  await server.connect(transport);
  return transport.handleRequest(req, { parsedBody });
}

export const GET = methodNotAllowed;
export const DELETE = methodNotAllowed;
