import crypto from 'crypto';

export function generateOpaqueToken(bytes = 24) {
  return crypto.randomBytes(bytes).toString('hex');
}

export function hashToken(token) {
  return crypto.createHash('sha256').update(token).digest('hex');
}
