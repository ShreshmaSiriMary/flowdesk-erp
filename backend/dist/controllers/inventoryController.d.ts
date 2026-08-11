import { Response, NextFunction } from 'express';
import { AuthenticatedRequest } from '../types';
export declare function getSummary(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void>;
export declare function getMovements(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void>;
export declare function addStockIn(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void>;
