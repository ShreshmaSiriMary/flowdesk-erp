import { Request, Response, NextFunction } from 'express';
import { AuthenticatedRequest } from '../types';
export declare function login(req: Request, res: Response, next: NextFunction): Promise<void>;
export declare function getMe(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void>;
export declare function getUsers(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void>;
export declare function createUser(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void>;
