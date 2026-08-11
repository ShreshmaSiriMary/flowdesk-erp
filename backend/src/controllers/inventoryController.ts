import { Response, NextFunction } from 'express';
import * as inventoryService from '../services/inventoryService';
import { AuthenticatedRequest } from '../types';

export async function getSummary(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  try {
    const summary = await inventoryService.getInventorySummary();
    res.status(200).json({
      success: true,
      data: summary,
    });
  } catch (error) {
    next(error);
  }
}

export async function getMovements(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  try {
    const page = req.query.page ? parseInt(req.query.page as string, 10) : 1;
    const limit = req.query.limit ? parseInt(req.query.limit as string, 10) : 15;
    const product_id = req.query.product_id as string;
    const movement_type = req.query.movement_type as 'IN' | 'OUT';

    const result = await inventoryService.getStockMovements({ page, limit, product_id, movement_type });
    res.status(200).json({
      success: true,
      data: result.movements,
      meta: result.meta,
    });
  } catch (error) {
    next(error);
  }
}

export async function addStockIn(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  try {
    const { product_id, quantity_changed, reason } = req.body;
    const result = await inventoryService.addStockIn(product_id, quantity_changed, reason, req.user?.userId);
    res.status(200).json({
      success: true,
      message: `Added ${quantity_changed} units to inventory stock`,
      data: result,
    });
  } catch (error) {
    next(error);
  }
}
