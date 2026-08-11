import { v4 as uuidv4 } from 'uuid';
import { dbQuery } from '../config/db';
import { AppError } from '../middleware/errorHandler';
import { Product, PaginationMeta } from '../types';

export interface ProductFilterParams {
  page?: number;
  limit?: number;
  search?: string;
  category?: string;
  low_stock_only?: boolean;
}

export async function getProducts(params: ProductFilterParams) {
  const page = Math.max(1, params.page || 1);
  const limit = Math.max(1, Math.min(100, params.limit || 10));
  const offset = (page - 1) * limit;

  let whereClauses: string[] = [];
  let queryParams: any[] = [];
  let paramIndex = 1;

  if (params.search && params.search.trim() !== '') {
    const searchPattern = `%${params.search.trim()}%`;
    whereClauses.push(`(name ILIKE $${paramIndex} OR sku ILIKE $${paramIndex} OR category ILIKE $${paramIndex} OR location ILIKE $${paramIndex})`);
    queryParams.push(searchPattern);
    paramIndex++;
  }

  if (params.category && params.category.trim() !== '') {
    whereClauses.push(`category = $${paramIndex}`);
    queryParams.push(params.category.trim());
    paramIndex++;
  }

  if (params.low_stock_only) {
    whereClauses.push(`current_stock <= min_stock_alert`);
  }

  const whereString = whereClauses.length > 0 ? `WHERE ${whereClauses.join(' AND ')}` : '';

  // Count
  const countRes = await dbQuery(`SELECT COUNT(*) as total FROM products ${whereString}`, queryParams);
  const total = parseInt(countRes.rows[0]?.total || '0', 10);

  // Data
  const dataQuery = `
    SELECT * FROM products
    ${whereString}
    ORDER BY name ASC
    LIMIT $${paramIndex} OFFSET $${paramIndex + 1}
  `;
  queryParams.push(limit, offset);

  const dataRes = await dbQuery(dataQuery, queryParams);

  const meta: PaginationMeta = {
    page,
    limit,
    total,
    totalPages: Math.ceil(total / limit) || 1,
  };

  return {
    products: dataRes.rows.map((p) => ({
      ...p,
      unit_price: parseFloat(p.unit_price),
      current_stock: parseInt(p.current_stock, 10),
      min_stock_alert: parseInt(p.min_stock_alert, 10),
    })) as Product[],
    meta,
  };
}

export async function getProductById(id: string) {
  const result = await dbQuery('SELECT * FROM products WHERE id = $1', [id]);
  if (result.rows.length === 0) {
    throw new AppError('Product not found', 404);
  }

  const p = result.rows[0];
  const product: Product = {
    ...p,
    unit_price: parseFloat(p.unit_price),
    current_stock: parseInt(p.current_stock, 10),
    min_stock_alert: parseInt(p.min_stock_alert, 10),
  };

  // Fetch recent stock movements for this product
  const movementsRes = await dbQuery(
    `SELECT sm.*, u.name as created_by_name
     FROM stock_movements sm
     LEFT JOIN users u ON sm.created_by = u.id
     WHERE sm.product_id = $1
     ORDER BY sm.created_at DESC
     LIMIT 20`,
    [id]
  );

  return {
    product,
    recentMovements: movementsRes.rows,
  };
}

export async function createProduct(data: Omit<Product, 'id' | 'created_at' | 'updated_at'>) {
  // Check unique SKU
  const skuCheck = await dbQuery('SELECT id FROM products WHERE LOWER(sku) = $1', [data.sku.toLowerCase()]);
  if (skuCheck.rows.length > 0) {
    throw new AppError(`Product SKU '${data.sku}' already exists. SKUs must be unique.`, 409);
  }

  const id = uuidv4();
  await dbQuery(
    `INSERT INTO products (
      id, name, sku, category, unit_price, current_stock, min_stock_alert, location
    ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
    [
      id,
      data.name,
      data.sku.toUpperCase(),
      data.category,
      data.unit_price,
      data.current_stock || 0,
      data.min_stock_alert || 5,
      data.location,
    ]
  );

  // If initial stock > 0, log initial IN stock movement
  if (data.current_stock > 0) {
    const smId = uuidv4();
    await dbQuery(
      `INSERT INTO stock_movements (id, product_id, quantity_changed, movement_type, reason)
       VALUES ($1, $2, $3, 'IN', 'Initial Stock Addition')`,
      [smId, id, data.current_stock]
    );
  }

  const res = await dbQuery('SELECT * FROM products WHERE id = $1', [id]);
  const p = res.rows[0];
  return {
    ...p,
    unit_price: parseFloat(p.unit_price),
    current_stock: parseInt(p.current_stock, 10),
    min_stock_alert: parseInt(p.min_stock_alert, 10),
  } as Product;
}

export async function updateProduct(id: string, data: Partial<Product>) {
  const existing = await dbQuery('SELECT id, sku FROM products WHERE id = $1', [id]);
  if (existing.rows.length === 0) {
    throw new AppError('Product not found', 404);
  }

  if (data.sku && data.sku.toLowerCase() !== existing.rows[0].sku.toLowerCase()) {
    const skuCheck = await dbQuery('SELECT id FROM products WHERE LOWER(sku) = $1 AND id != $2', [data.sku.toLowerCase(), id]);
    if (skuCheck.rows.length > 0) {
      throw new AppError(`SKU '${data.sku}' is already assigned to another product.`, 409);
    }
  }

  const fields: string[] = [];
  const params: any[] = [];
  let paramIdx = 1;

  const allowedKeys: (keyof Product)[] = [
    'name', 'sku', 'category', 'unit_price', 'current_stock', 'min_stock_alert', 'location'
  ];

  for (const key of allowedKeys) {
    if (data[key] !== undefined) {
      fields.push(`${key} = $${paramIdx}`);
      params.push(key === 'sku' && typeof data[key] === 'string' ? (data[key] as string).toUpperCase() : data[key]);
      paramIdx++;
    }
  }

  fields.push(`updated_at = CURRENT_TIMESTAMP`);
  params.push(id);

  const updateQuery = `UPDATE products SET ${fields.join(', ')} WHERE id = $${paramIdx} RETURNING *`;
  const res = await dbQuery(updateQuery, params);
  const p = res.rows[0];
  return {
    ...p,
    unit_price: parseFloat(p.unit_price),
    current_stock: parseInt(p.current_stock, 10),
    min_stock_alert: parseInt(p.min_stock_alert, 10),
  } as Product;
}
