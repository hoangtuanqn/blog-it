import { Router, type NextFunction, type Request, type Response } from 'express';
import { loadUser } from '~/auth';
import { AGENT_CLAIM, AGENT_OAUTH, EMAIL_MAX, EMAIL_PATTERN } from '~/config/constants';
import { isRateLimited } from '~/services/rateLimit';
import { OAuthError, issuer } from '~/services/agentOauth';
import { createClaim, findClaimForUser, reissueCode, resolveClaim } from '~/services/agentClaim';

const router = Router();

const clientIp = (req: Request) => String(req.headers['x-real-ip'] || req.ip || '');
const verificationUri = () => `${issuer()}/agent/claim`;

const guarded =
  (handler: (req: Request, res: Response) => Promise<unknown>) =>
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      await handler(req, res);
    } catch (err) {
      if (err instanceof OAuthError) {
        return res.status(err.status).json({ error: err.error, error_description: err.description });
      }
      next(err);
    }
  };

router.post(
  '/identity',
  guarded(async (req, res) => {
    const { type, login_hint: email } = req.body ?? {};
    if (type !== 'service_auth') throw new OAuthError('unsupported_identity_type', 'Only service_auth is supported');
    if (typeof email !== 'string' || email.length > EMAIL_MAX || !EMAIL_PATTERN.test(email)) {
      throw new OAuthError('invalid_request', 'login_hint must be the reader email address');
    }
    if (
      isRateLimited(`agent-identity-ip:${clientIp(req)}`, AGENT_CLAIM.rateLimit.identityIp) ||
      isRateLimited(`agent-identity-email:${email.toLowerCase()}`, AGENT_CLAIM.rateLimit.identityEmail)
    ) {
      throw new OAuthError('temporarily_unavailable', 'Too many requests, try later', 429);
    }

    const claim = await createClaim(email);
    res.set('Cache-Control', 'no-store').json({
      registration_id: claim.id,
      registration_type: 'service_auth',
      claim_url: verificationUri(),
      claim_token: claim.claimToken,
      claim_token_expires: new Date(Date.now() + AGENT_CLAIM.reclaimWindowMin * 60e3).toISOString(),
      post_claim_scopes: [AGENT_CLAIM.scope],
      claim: {
        user_code: claim.userCode,
        expires_in: AGENT_CLAIM.ttlSec,
        verification_uri: verificationUri(),
        interval: AGENT_CLAIM.intervalSec,
      },
    });
  }),
);

router.post(
  '/identity/claim',
  guarded(async (req, res) => {
    if (isRateLimited(`agent-identity-ip:${clientIp(req)}`, AGENT_CLAIM.rateLimit.identityIp)) {
      throw new OAuthError('temporarily_unavailable', 'Too many requests, try later', 429);
    }
    const { userCode, expiresIn } = await reissueCode(req.body?.claim_token);
    res.set('Cache-Control', 'no-store').json({
      claim: {
        user_code: userCode,
        expires_in: expiresIn,
        verification_uri: verificationUri(),
        interval: AGENT_CLAIM.intervalSec,
      },
    });
  }),
);

// the two endpoints below are used by the signed-in reader on the claim page
const readerGuard = async (req: Request, res: Response) => {
  if (req.headers.origin !== issuer()) throw new OAuthError('invalid_request', 'Bad origin', 403);
  if (!req.user) {
    res.status(401).json({ error: 'login_required' });
    return null;
  }
  if (!req.user.verified) {
    res.status(403).json({ error: 'verification_required' });
    return null;
  }
  if (isRateLimited(`agent-claim-user:${req.user.id}`, AGENT_CLAIM.rateLimit.claimUser)) {
    throw new OAuthError('temporarily_unavailable', 'Too many attempts, try later', 429);
  }
  return req.user;
};

router.post(
  '/claim/context',
  loadUser,
  guarded(async (req, res) => {
    const user = await readerGuard(req, res);
    if (!user) return;
    const claim = await findClaimForUser(user.email, req.body?.user_code);
    if (!claim) return res.status(404).json({ error: 'code_not_found' });

    res.json({
      email: user.email,
      scopes: claim.scope.split(' ').map((id: string) => ({ id, description: AGENT_OAUTH.scopes[id] })),
    });
  }),
);

router.post(
  '/claim/complete',
  loadUser,
  guarded(async (req, res) => {
    const user = await readerGuard(req, res);
    if (!user) return;
    const claim = await findClaimForUser(user.email, req.body?.user_code);
    if (!claim) return res.status(404).json({ error: 'code_not_found' });

    const requested: string[] = claim.scope.split(' ');
    const approved = Array.isArray(req.body?.approved_scopes)
      ? requested.filter((scope) => req.body.approved_scopes.includes(scope))
      : [];
    const grant = req.body?.approve === true && approved.length > 0;
    if (!(await resolveClaim(claim.id, user.id, grant ? approved.join(' ') : null))) {
      return res.status(404).json({ error: 'code_not_found' });
    }
    res.json({ approved: grant });
  }),
);

export default router;
