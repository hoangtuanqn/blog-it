import { WebStandardStreamableHTTPServerTransport } from '@modelcontextprotocol/sdk/server/webStandardStreamableHttp.js';
import { createMcpServer } from '@/lib/mcpServer';
import { MCP } from '@/config/constants';

export const dynamic = 'force-dynamic';

const methodNotAllowed = () => new Response('Method Not Allowed', { status: 405, headers: { Allow: 'POST' } });

export async function POST(req: Request) {
  const declared = Number(req.headers.get('content-length') ?? 0);
  if (declared > MCP.maxBodyBytes) return new Response('Payload Too Large', { status: 413 });

  const server = createMcpServer();
  const transport = new WebStandardStreamableHTTPServerTransport({
    sessionIdGenerator: undefined,
    enableJsonResponse: true,
  });
  await server.connect(transport);
  return transport.handleRequest(req);
}

export const GET = methodNotAllowed;
export const DELETE = methodNotAllowed;
