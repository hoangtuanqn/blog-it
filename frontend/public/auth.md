# auth.md

How an AI agent gets access to a signed-in reader's data on tuanitz.com.

Most of the site is public and needs no authentication: read posts, search, and the MCP tools `search_posts`, `get_post` and `list_tags` at `https://tuanitz.com/mcp`. Authentication is only needed for personal data, today the reader's saved posts (`my_saved_posts` MCP tool and `GET /api/agent/saved`).

## Audience

Agents acting on behalf of a human reader who has an account on tuanitz.com. A human must approve every grant. Two ways to start: the browser flow (below) or email registration (`service_auth`). There is no `anonymous` or `identity_assertion` registration.

## Flow (OAuth 2.1 style: authorization code with PKCE)

1. Discover: `GET https://tuanitz.com/.well-known/oauth-protected-resource` then `GET https://tuanitz.com/.well-known/oauth-authorization-server`.
2. Register a public client (RFC 7591): `POST https://tuanitz.com/api/oauth/register` with JSON `{"client_name": "...", "redirect_uris": ["https://..."]}`. Redirect URIs must be https, or http on a loopback host. The response contains `client_id`. No client secret is issued.
3. Send the human to `https://tuanitz.com/oauth/authorize` with `response_type=code`, `client_id`, `redirect_uri` (exactly as registered), `scope=saved:read`, `state`, `code_challenge` (S256, required) and `code_challenge_method=S256`. The reader logs in if needed, sees the client name and redirect host, and approves or denies.
4. Exchange the code: `POST https://tuanitz.com/api/oauth/token` (`application/x-www-form-urlencoded`) with `grant_type=authorization_code`, `code`, `client_id`, `redirect_uri`, `code_verifier`. Codes live 60 seconds and work once.
5. Call the API with `Authorization: Bearer <access_token>`. Access tokens are JWTs (ES256, keys at `https://tuanitz.com/api/oauth/jwks`) and last 1 hour.
6. Refresh: `grant_type=refresh_token` with `refresh_token` and `client_id`. Refresh tokens rotate on every use and last 30 days. Reusing an old refresh token revokes the whole grant, so store the newest one.
7. Revoke: `POST https://tuanitz.com/api/oauth/revoke` with `token` (refresh token) and `client_id`. Access tokens stop working as soon as their grant is revoked.

## Email registration (`service_auth`, no browser redirect)

For agents that cannot receive a redirect.

1. `POST https://tuanitz.com/api/agent/identity` with JSON `{"type": "service_auth", "login_hint": "<reader email>"}`. Show the reader the scopes you will request (`saved:read`) and get their agreement first. The response contains `claim_token` (keep it secret, in memory only), `claim.user_code` (6 digits), `claim.verification_uri`, `claim.expires_in` (600 seconds) and `claim.interval` (5 seconds).
2. Tell the reader to open `verification_uri`, sign in with that same email, type the `user_code` and approve. The code only works for the account whose email you gave. Warn the reader to enter codes only from agents they started themselves.
3. Poll `POST https://tuanitz.com/api/oauth/token` (`application/x-www-form-urlencoded`) with `grant_type=urn:workos:agent-auth:grant-type:claim` and `claim_token`, at least `interval` seconds apart. Errors: `authorization_pending` (keep polling), `slow_down` (poll less often), `expired_token` (the code expired, go to 4), `access_denied` (the reader said no), `invalid_grant` (unknown or already used).
4. After `expired_token`, `POST https://tuanitz.com/api/agent/identity/claim` with `{"claim_token": "..."}` for a new `user_code`. A claim token is valid for 60 minutes; after `claim_expired` start again at step 1.
5. Success returns `access_token`, `refresh_token`, `expires_in`, `scope` and `client_id`. Use the refresh and revoke steps above (`client_id` from the response).

Limit: 5 registrations per hour per IP and per email.

## Scopes

- `saved:read`: list the posts the reader saved. Read-only. There are no write scopes.

## Errors

Protected endpoints answer `401` with `WWW-Authenticate: Bearer ...` and `resource_metadata` pointing at the protected resource metadata. `403 insufficient_scope` means the token lacks the scope.

## Limits

Registration: 10 per hour per IP. Token endpoint: 60 requests per minute per IP. Unused clients are deleted after 7 days.
