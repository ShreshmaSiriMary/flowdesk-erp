import { Response, NextFunction } from 'express';
import * as challanService from '../services/challanService';
import { AuthenticatedRequest } from '../types';

export async function getChallans(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  try {
    const page = req.query.page ? parseInt(req.query.page as string, 10) : 1;
    const limit = req.query.limit ? parseInt(req.query.limit as string, 10) : 10;
    const search = req.query.search as string;
    const status = req.query.status as string;
    const customer_id = req.query.customer_id as string;

    const result = await challanService.getChallans({ page, limit, search, status, customer_id });
    res.status(200).json({
      success: true,
      data: result.challans,
      meta: result.meta,
    });
  } catch (error) {
    next(error);
  }
}

export async function getChallanById(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  try {
    const id = req.params.id as string;
    const result = await challanService.getChallanById(id);
    res.status(200).json({
      success: true,
      data: result,
    });
  } catch (error) {
    next(error);
  }
}

export async function createChallan(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  try {
    const result = await challanService.createChallan(req.body, req.user?.userId);
    res.status(201).json({
      success: true,
      message: `Sales Challan ${result.challan_number} saved as DRAFT.`,
      data: result,
    });
  } catch (error) {
    next(error);
  }
}

export async function confirmChallan(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  try {
    const id = req.params.id as string;
    const result = await challanService.confirmChallan(id, req.user?.userId);
    res.status(200).json({
      success: true,
      message: result.message,
      data: result,
    });
  } catch (error) {
    next(error);
  }
}

export async function cancelChallan(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  try {
    const id = req.params.id as string;
    const result = await challanService.cancelChallan(id, req.user?.userId);
    res.status(200).json({
      success: true,
      message: result.message,
      data: result,
    });
  } catch (error) {
    next(error);
  }
}
