import { Response, NextFunction } from 'express';
import { AuthenticatedRequest } from '../types';
export declare function getStats(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void>;
export declare function globalSearch(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void>;
