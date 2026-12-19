import app from './app';
import { env } from './config/env';
import { HOUR_MS } from './config/constants';
import { pruneClaims } from './services/agentClaim';
import { pruneOauth } from './services/agentOauth';
import { scheduleRepoRefresh } from './services/repoRefresh';

app.listen(env.port, () => console.log(`API listening on :${env.port}`));

const prune = () =>
  Promise.all([pruneOauth(), pruneClaims()]).catch((err) => console.error('[oauth] prune failed', err));
prune();
setInterval(prune, HOUR_MS).unref();
scheduleRepoRefresh();
