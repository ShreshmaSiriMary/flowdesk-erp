import { UserTokenPayload } from '../types';
export declare function generateToken(payload: UserTokenPayload): string;
export declare function verifyToken(token: string): UserTokenPayload;
