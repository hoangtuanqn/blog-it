import { Router, type NextFunction, type Request, type Response } from 'express';
import { loadUser } from '~/auth';
import { AGENT_CLAIM, AGENT_OAUTH } from '~/config/constants';
import { exchangeClaim } from '~/services/agentClaim';
import { isRateLimited } from '~/services/rateLimit';
import {
  OAuthError,
  createAuthCode,
  exchangeCode,
  issuer,
  publicJwks,
  refreshTokens,
  registerClient,
  revokeToken,
  validateAuthRequest,
} from '~/services/agentOauth';

const router = Router();

const clientIp = (req: Request) => String(req.headers['x-real-ip'] || req.ip || '');

function sendError(res: Response, err: OAuthError) {
  res.status(err.status).json({ error: err.error, error_description: err.description });
}

// expected OAuthErrors become RFC 6749 error bodies; anything else goes to the generic handler
const guarded =
  (handler: (req: Request, res: Response) => Promise<unknown>) =>
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      await handler(req, res);
    } catch (err) {
      if (err instanceof OAuthError) return sendError(res, err);
      next(err);
    }
  };

const noStore = (res: Response) => res.set({ 'Cache-Control': 'no-store', Pragma: 'no-cache' });

router.post(
  '/register',
  guarded(async (req, res) => {
    if (isRateLimited(`oauth-register:${clientIp(req)}`, AGENT_OAUTH.rateLimit.register)) {
      throw new OAuthError('temporarily_unavailable', 'Too many registrations, try later', 429);
    }
    const client = await registerClient(req.body?.client_name, req.body?.redirect_uris);
    noStore(res)
      .status(201)
      .json({
        client_id: client.id,
        client_name: client.name,
        redirect_uris: client.redirectUris,
        token_endpoint_auth_method: 'none',
        grant_types: ['authorization_code', 'refresh_token'],
        response_types: ['code'],
        scope: Object.keys(AGENT_OAUTH.scopes).join(' '),
      });
  }),
);

router.get(
  '/authorize/context',
  loadUser,
  guarded(async (req, res) => {
    const { client, request } = await validateAuthRequest(req.query);
    if (!req.user) return res.status(401).json({ error: 'login_required' });
    if (!req.user.verified) return res.status(403).json({ error: 'verification_required' });

    noStore(res).json({
      client: { name: client.name, redirectHost: new URL(request.redirectUri).host },
      scopes: request.scope.map((id) => ({ id, description: AGENT_OAUTH.scopes[id] })),
      user: { name: req.user.name, email: req.user.email },
    });
  }),
);

router.post(
  '/authorize/decision',
  loadUser,
  guarded(async (req, res) => {
    if (req.headers.origin !== issuer()) throw new OAuthError('invalid_request', 'Bad origin', 403);
    if (!req.user) return res.status(401).json({ error: 'login_required' });
    if (!req.user.verified) return res.status(403).json({ error: 'verification_required' });
    if (isRateLimited(`oauth-decision:${req.user.id}`, AGENT_OAUTH.rateLimit.decision)) {
      throw new OAuthError('temporarily_unavailable', 'Too many requests', 429);
    }

    const { request } = await validateAuthRequest(req.body ?? {});
    const redirect = new URL(request.redirectUri);
    const state = req.body?.state;
    if (typeof state === 'string') redirect.searchParams.set('state', state);
    redirect.searchParams.set('iss', issuer());

    const approved = Array.isArray(req.body?.approved_scopes)
      ? request.scope.filter((scope) => req.body.approved_scopes.includes(scope))
      : [];
    if (req.body?.approve !== true || !approved.length) {
      redirect.searchParams.set('error', 'access_denied');
      return res.json({ redirect: redirect.toString() });
    }

    redirect.searchParams.set('code', await createAuthCode({ ...request, scope: approved }, req.user.id));
    res.json({ redirect: redirect.toString() });
  }),
);

router.post(
  '/token',
  guarded(async (req, res) => {
    if (isRateLimited(`oauth-token:${clientIp(req)}`, AGENT_OAUTH.rateLimit.token)) {
      throw new OAuthError('temporarily_unavailable', 'Too many requests', 429);
    }

    const body = req.body ?? {};
    let tokens;
    if (body.grant_type === 'authorization_code') {
      tokens = await exchangeCode({
        code: body.code,
        clientId: body.client_id,
        redirectUri: body.redirect_uri,
        verifier: body.code_verifier,
      });
    } else if (body.grant_type === 'refresh_token') {
      tokens = await refreshTokens({ refreshToken: body.refresh_token, clientId: body.client_id, scope: body.scope });
    } else if (body.grant_type === AGENT_CLAIM.grantType) {
      tokens = await exchangeClaim(body.claim_token);
    } else {
      throw new OAuthError('unsupported_grant_type', 'Unsupported grant_type');
    }
    noStore(res).json(tokens);
  }),
);

// RFC 7009: always 200, even for unknown tokens
router.post(
  '/revoke',
  guarded(async (req, res) => {
    await revokeToken(req.body?.token, req.body?.client_id);
    noStore(res).status(200).json({});
  }),
);

router.get(
  '/jwks',
  guarded(async (req, res) => {
    res.set('Cache-Control', 'public, max-age=3600').json(await publicJwks());
  }),
);

export default router;
