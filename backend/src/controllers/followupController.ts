import { Response, NextFunction } from 'express';
import * as followupService from '../services/followupService';
import { AuthenticatedRequest } from '../types';

export async function addFollowup(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  try {
    const result = await followupService.addFollowup(req.body, req.user?.userId);
    res.status(201).json({
      success: true,
      message: 'Customer follow-up note recorded',
      data: result,
    });
  } catch (error) {
    next(error);
  }
}

export async function getUpcomingFollowups(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  try {
    const limit = req.query.limit ? parseInt(req.query.limit as string, 10) : 10;
    const result = await followupService.getUpcomingFollowups(limit);
    res.status(200).json({
      success: true,
      data: result,
    });
  } catch (error) {
    next(error);
  }
}

export async function listAllFollowups(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  try {
    const page = req.query.page ? parseInt(req.query.page as string, 10) : 1;
    const limit = req.query.limit ? parseInt(req.query.limit as string, 10) : 10;
    const result = await followupService.listAllFollowups(page, limit);
    res.status(200).json({
      success: true,
      data: result.followups,
      meta: result.meta,
    });
  } catch (error) {
    next(error);
  }
}
