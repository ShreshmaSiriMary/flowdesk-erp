import jwt from 'jsonwebtoken';
import { UserTokenPayload } from '../types';

const JWT_SECRET = process.env.JWT_SECRET || 'flowdesk_fallback_secret_key_2026';
const JWT_EXPIRES_IN = '24h';

export function generateToken(payload: UserTokenPayload): string {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN });
}

export function verifyToken(token: string): UserTokenPayload {
  return jwt.verify(token, JWT_SECRET) as UserTokenPayload;
}
