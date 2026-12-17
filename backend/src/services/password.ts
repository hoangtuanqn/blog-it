import crypto from 'crypto';
import { PASSWORD_MAX, PASSWORD_MIN, SCRYPT_KEY_LEN, SCRYPT_SALT_BYTES } from '~/config/constants';

export function isValidPassword(password: string) {
  return password.length >= PASSWORD_MIN && password.length <= PASSWORD_MAX;
}

function scrypt(password: string, salt: Buffer) {
  return new Promise<Buffer>((resolve, reject) => {
    crypto.scrypt(password, salt, SCRYPT_KEY_LEN, (error, key) => (error ? reject(error) : resolve(key)));
  });
}

export async function hashPassword(password: string) {
  const salt = crypto.randomBytes(SCRYPT_SALT_BYTES);
  const key = await scrypt(password, salt);
  return `${salt.toString('hex')}:${key.toString('hex')}`;
}

export async function checkPassword(password: string, stored: unknown) {
  const [salt, key] = String(stored).split(':');
  if (!key) return false;
  const derived = await scrypt(password, Buffer.from(salt, 'hex'));
  return crypto.timingSafeEqual(derived, Buffer.from(key, 'hex'));
}
