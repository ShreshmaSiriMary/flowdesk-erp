import { Response, NextFunction } from 'express';
import { AuthenticatedRequest } from '../types';
export declare function addFollowup(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void>;
export declare function getUpcomingFollowups(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void>;
export declare function listAllFollowups(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void>;
