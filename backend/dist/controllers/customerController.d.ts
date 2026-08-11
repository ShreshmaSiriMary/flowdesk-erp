import { Request, Response, NextFunction } from 'express';
export declare function getCustomers(req: Request, res: Response, next: NextFunction): Promise<void>;
export declare function getCustomerById(req: Request, res: Response, next: NextFunction): Promise<void>;
export declare function createCustomer(req: Request, res: Response, next: NextFunction): Promise<void>;
export declare function updateCustomer(req: Request, res: Response, next: NextFunction): Promise<void>;
export declare function deleteCustomer(req: Request, res: Response, next: NextFunction): Promise<void>;
