import app from './app';
import { env } from './config/env';
import { HOUR_MS } from './config/constants';
import { pruneOauth } from './services/agentOauth';

app.listen(env.port, () => console.log(`API listening on :${env.port}`));

const prune = () => pruneOauth().catch((err) => console.error('[oauth] prune failed', err));
prune();
setInterval(prune, HOUR_MS).unref();
