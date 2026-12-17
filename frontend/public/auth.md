# auth.md

How an AI agent gets access to a signed-in reader's data on tuanitz.com.

Most of the site is public and needs no authentication: read posts, search, and the MCP tools `search_posts`, `get_post` and `list_tags` at `https://tuanitz.com/mcp`. Authentication is only needed for personal data, today the reader's saved posts (`my_saved_posts` MCP tool and `GET /api/agent/saved`).

## Audience

Agents acting on behalf of a human reader who has an account on tuanitz.com. There is no anonymous, machine-only or email-assertion registration: a human must approve every grant.

## Flow (OAuth 2.1 style: authorization code with PKCE)

1. Discover: `GET https://tuanitz.com/.well-known/oauth-protected-resource` then `GET https://tuanitz.com/.well-known/oauth-authorization-server`.
2. Register a public client (RFC 7591): `POST https://tuanitz.com/api/oauth/register` with JSON `{"client_name": "...", "redirect_uris": ["https://..."]}`. Redirect URIs must be https, or http on a loopback host. The response contains `client_id`. No client secret is issued.
3. Send the human to `https://tuanitz.com/oauth/authorize` with `response_type=code`, `client_id`, `redirect_uri` (exactly as registered), `scope=saved:read`, `state`, `code_challenge` (S256, required) and `code_challenge_method=S256`. The reader logs in if needed, sees the client name and redirect host, and approves or denies.
4. Exchange the code: `POST https://tuanitz.com/api/oauth/token` (`application/x-www-form-urlencoded`) with `grant_type=authorization_code`, `code`, `client_id`, `redirect_uri`, `code_verifier`. Codes live 60 seconds and work once.
5. Call the API with `Authorization: Bearer <access_token>`. Access tokens are JWTs (ES256, keys at `https://tuanitz.com/api/oauth/jwks`) and last 1 hour.
6. Refresh: `grant_type=refresh_token` with `refresh_token` and `client_id`. Refresh tokens rotate on every use and last 30 days. Reusing an old refresh token revokes the whole grant, so store the newest one.
7. Revoke: `POST https://tuanitz.com/api/oauth/revoke` with `token` (refresh token) and `client_id`. Access tokens stop working as soon as their grant is revoked.

## Scopes

- `saved:read`: list the posts the reader saved. Read-only. There are no write scopes.

## Errors

Protected endpoints answer `401` with `WWW-Authenticate: Bearer ...` and `resource_metadata` pointing at the protected resource metadata. `403 insufficient_scope` means the token lacks the scope.

## Limits

Registration: 10 per hour per IP. Token endpoint: 60 requests per minute per IP. Unused clients are deleted after 7 days.
