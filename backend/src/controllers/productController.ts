import { Request, Response, NextFunction } from 'express';
import * as productService from '../services/productService';

export async function getProducts(req: Request, res: Response, next: NextFunction) {
  try {
    const page = req.query.page ? parseInt(req.query.page as string, 10) : 1;
    const limit = req.query.limit ? parseInt(req.query.limit as string, 10) : 10;
    const search = req.query.search as string;
    const category = req.query.category as string;
    const low_stock_only = req.query.low_stock_only === 'true';

    const result = await productService.getProducts({ page, limit, search, category, low_stock_only });
    res.status(200).json({
      success: true,
      data: result.products,
      meta: result.meta,
    });
  } catch (error) {
    next(error);
  }
}

export async function getProductById(req: Request, res: Response, next: NextFunction) {
  try {
    const id = req.params.id as string;
    const result = await productService.getProductById(id);
    res.status(200).json({
      success: true,
      data: result,
    });
  } catch (error) {
    next(error);
  }
}

export async function createProduct(req: Request, res: Response, next: NextFunction) {
  try {
    const product = await productService.createProduct(req.body);
    res.status(201).json({
      success: true,
      message: 'Product catalog item created successfully',
      data: product,
    });
  } catch (error) {
    next(error);
  }
}

export async function updateProduct(req: Request, res: Response, next: NextFunction) {
  try {
    const id = req.params.id as string;
    const product = await productService.updateProduct(id, req.body);
    res.status(200).json({
      success: true,
      message: 'Product catalog item updated',
      data: product,
    });
  } catch (error) {
    next(error);
  }
}
