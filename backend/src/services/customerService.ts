import { v4 as uuidv4 } from 'uuid';
import { dbQuery } from '../config/db';
import { AppError } from '../middleware/errorHandler';
import { Customer, CustomerType, CustomerStatus, PaginationMeta } from '../types';

export interface CustomerFilterParams {
  page?: number;
  limit?: number;
  search?: string;
  status?: CustomerStatus;
  customer_type?: CustomerType;
}

export async function getCustomers(params: CustomerFilterParams) {
  const page = Math.max(1, params.page || 1);
  const limit = Math.max(1, Math.min(100, params.limit || 10));
  const offset = (page - 1) * limit;

  let whereClauses: string[] = [];
  let queryParams: any[] = [];
  let paramIndex = 1;

  if (params.search && params.search.trim() !== '') {
    const searchPattern = `%${params.search.trim()}%`;
    whereClauses.push(`(name ILIKE $${paramIndex} OR email ILIKE $${paramIndex} OR mobile ILIKE $${paramIndex} OR business_name ILIKE $${paramIndex})`);
    queryParams.push(searchPattern);
    paramIndex++;
  }

  if (params.status) {
    whereClauses.push(`status = $${paramIndex}`);
    queryParams.push(params.status);
    paramIndex++;
  }

  if (params.customer_type) {
    whereClauses.push(`customer_type = $${paramIndex}`);
    queryParams.push(params.customer_type);
    paramIndex++;
  }

  const whereString = whereClauses.length > 0 ? `WHERE ${whereClauses.join(' AND ')}` : '';

  // Count query
  const countQuery = `SELECT COUNT(*) as total FROM customers ${whereString}`;
  const countRes = await dbQuery(countQuery, queryParams);
  const total = parseInt(countRes.rows[0]?.total || '0', 10);

  // Data query
  const dataQuery = `
    SELECT * FROM customers
    ${whereString}
    ORDER BY created_at DESC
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
    customers: dataRes.rows as Customer[],
    meta,
  };
}

export async function getCustomerById(id: string) {
  const result = await dbQuery('SELECT * FROM customers WHERE id = $1', [id]);
  if (result.rows.length === 0) {
    throw new AppError('Customer not found', 404);
  }

  const customer = result.rows[0] as Customer;

  // Also fetch follow-up history
  const followupsRes = await dbQuery(
    `SELECT cf.*, u.name as created_by_name
     FROM customer_followups cf
     LEFT JOIN users u ON cf.created_by = u.id
     WHERE cf.customer_id = $1
     ORDER BY cf.created_at DESC`,
    [id]
  );

  // Also fetch customer sales challans overview
  const challansRes = await dbQuery(
    `SELECT sc.id, sc.challan_number, sc.total_quantity, sc.total_amount, sc.status, sc.created_at
     FROM sales_challans sc
     WHERE sc.customer_id = $1
     ORDER BY sc.created_at DESC
     LIMIT 10`,
    [id]
  );

  return {
    customer,
    followups: followupsRes.rows,
    challans: challansRes.rows,
  };
}

export async function createCustomer(data: Omit<Customer, 'id' | 'created_at' | 'updated_at'>) {
  const id = uuidv4();
  await dbQuery(
    `INSERT INTO customers (
      id, name, mobile, email, business_name, gst_number, customer_type, address, status, next_followup_date, notes
    ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)`,
    [
      id,
      data.name,
      data.mobile,
      data.email.toLowerCase(),
      data.business_name,
      data.gst_number || null,
      data.customer_type,
      data.address,
      data.status || 'LEAD',
      data.next_followup_date || null,
      data.notes || null,
    ]
  );

  const res = await dbQuery('SELECT * FROM customers WHERE id = $1', [id]);
  return res.rows[0] as Customer;
}

export async function updateCustomer(id: string, data: Partial<Customer>) {
  const existing = await dbQuery('SELECT id FROM customers WHERE id = $1', [id]);
  if (existing.rows.length === 0) {
    throw new AppError('Customer not found', 404);
  }

  const fields: string[] = [];
  const params: any[] = [];
  let paramIdx = 1;

  const allowedKeys: (keyof Customer)[] = [
    'name', 'mobile', 'email', 'business_name', 'gst_number',
    'customer_type', 'address', 'status', 'next_followup_date', 'notes'
  ];

  for (const key of allowedKeys) {
    if (data[key] !== undefined) {
      fields.push(`${key} = $${paramIdx}`);
      params.push(key === 'email' && typeof data[key] === 'string' ? (data[key] as string).toLowerCase() : data[key]);
      paramIdx++;
    }
  }

  fields.push(`updated_at = CURRENT_TIMESTAMP`);
  params.push(id);

  const updateQuery = `UPDATE customers SET ${fields.join(', ')} WHERE id = $${paramIdx} RETURNING *`;
  const res = await dbQuery(updateQuery, params);
  return res.rows[0] as Customer;
}

export async function deleteCustomer(id: string) {
  // Check if customer has associated confirmed challans
  const checkChallans = await dbQuery('SELECT id FROM sales_challans WHERE customer_id = $1 AND status = $2', [id, 'CONFIRMED']);
  if (checkChallans.rows.length > 0) {
    throw new AppError('Cannot delete customer with active confirmed sales challans. Consider marking status as INACTIVE.', 400);
  }

  const res = await dbQuery('DELETE FROM customers WHERE id = $1 RETURNING id', [id]);
  if (res.rows.length === 0) {
    throw new AppError('Customer not found', 404);
  }
  return { id };
}
