import { Request, Response, NextFunction } from 'express';
import * as customerService from '../services/customerService';
import { CustomerStatus, CustomerType } from '../types';

export async function getCustomers(req: Request, res: Response, next: NextFunction) {
  try {
    const page = req.query.page ? parseInt(req.query.page as string, 10) : 1;
    const limit = req.query.limit ? parseInt(req.query.limit as string, 10) : 10;
    const search = req.query.search as string;
    const status = req.query.status as CustomerStatus;
    const customer_type = req.query.customer_type as CustomerType;

    const result = await customerService.getCustomers({ page, limit, search, status, customer_type });
    res.status(200).json({
      success: true,
      data: result.customers,
      meta: result.meta,
    });
  } catch (error) {
    next(error);
  }
}

export async function getCustomerById(req: Request, res: Response, next: NextFunction) {
  try {
    const id = req.params.id as string;
    const result = await customerService.getCustomerById(id);
    res.status(200).json({
      success: true,
      data: result,
    });
  } catch (error) {
    next(error);
  }
}

export async function createCustomer(req: Request, res: Response, next: NextFunction) {
  try {
    const customer = await customerService.createCustomer(req.body);
    res.status(201).json({
      success: true,
      message: 'Customer record created successfully',
      data: customer,
    });
  } catch (error) {
    next(error);
  }
}

export async function updateCustomer(req: Request, res: Response, next: NextFunction) {
  try {
    const id = req.params.id as string;
    const customer = await customerService.updateCustomer(id, req.body);
    res.status(200).json({
      success: true,
      message: 'Customer details updated',
      data: customer,
    });
  } catch (error) {
    next(error);
  }
}

export async function deleteCustomer(req: Request, res: Response, next: NextFunction) {
  try {
    const id = req.params.id as string;
    const result = await customerService.deleteCustomer(id);
    res.status(200).json({
      success: true,
      message: 'Customer record deleted',
      data: result,
    });
  } catch (error) {
    next(error);
  }
}
