import { Response, NextFunction } from 'express';
import { AuthenticatedRequest } from '../types';
export declare function authenticateToken(req: AuthenticatedRequest, res: Response, next: NextFunction): void;
