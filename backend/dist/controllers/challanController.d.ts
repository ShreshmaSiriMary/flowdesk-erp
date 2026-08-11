import { Response, NextFunction } from 'express';
import { AuthenticatedRequest } from '../types';
export declare function getChallans(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void>;
export declare function getChallanById(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void>;
export declare function createChallan(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void>;
export declare function confirmChallan(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void>;
export declare function cancelChallan(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void>;
