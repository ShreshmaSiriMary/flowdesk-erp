import { Request, Response, NextFunction } from 'express';
import * as authService from '../services/authService';
import { AuthenticatedRequest } from '../types';

export async function login(req: Request, res: Response, next: NextFunction) {
  try {
    const { email, password } = req.body;
    const result = await authService.loginUser(email, password);
    res.status(200).json({
      success: true,
      message: 'Login successful',
      data: result,
    });
  } catch (error) {
    next(error);
  }
}

export async function getMe(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  try {
    const user = await authService.getCurrentUser(req.user!.userId);
    res.status(200).json({
      success: true,
      data: user,
    });
  } catch (error) {
    next(error);
  }
}

export async function getUsers(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  try {
    const users = await authService.listAllUsers();
    res.status(200).json({
      success: true,
      data: users,
    });
  } catch (error) {
    next(error);
  }
}

export async function createUser(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  try {
    const newUser = await authService.createUser(req.body);
    res.status(201).json({
      success: true,
      message: 'User account created successfully',
      data: newUser,
    });
  } catch (error) {
    next(error);
  }
}
