import fs from 'fs';
import path from 'path';
import { generateSigningJwk } from '~/services/agentOauth';

async function main() {
  const envFile = path.resolve(process.cwd(), '.env');
  const current = fs.existsSync(envFile) ? fs.readFileSync(envFile, 'utf8') : '';

  if (/^OAUTH_SIGNING_JWK=/m.test(current)) {
    console.log('OAUTH_SIGNING_JWK already set, nothing changed');
    return;
  }
  const separator = current === '' || current.endsWith('\n') ? '' : '\n';
  fs.appendFileSync(envFile, `${separator}OAUTH_SIGNING_JWK='${await generateSigningJwk()}'\n`);
  console.log('OAUTH_SIGNING_JWK written to .env (value not printed)');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
