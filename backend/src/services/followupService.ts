import { v4 as uuidv4 } from 'uuid';
import { dbQuery } from '../config/db';
import { AppError } from '../middleware/errorHandler';
import { CustomerFollowup, PaginationMeta } from '../types';

export async function addFollowup(
  data: { customer_id: string; note: string; followup_date: string; status_at_time?: string },
  userId?: string
) {
  const custRes = await dbQuery('SELECT id, status FROM customers WHERE id = $1', [data.customer_id]);
  if (custRes.rows.length === 0) {
    throw new AppError('Customer not found', 404);
  }

  const currentStatus = data.status_at_time || custRes.rows[0].status;
  const id = uuidv4();

  await dbQuery(
    `INSERT INTO customer_followups (
      id, customer_id, note, followup_date, status_at_time, created_by
    ) VALUES ($1, $2, $3, $4, $5, $6)`,
    [id, data.customer_id, data.note, data.followup_date, currentStatus, userId || null]
  );

  // Update customer's next_followup_date and optional status
  await dbQuery(
    `UPDATE customers
     SET next_followup_date = $1, status = $2, updated_at = CURRENT_TIMESTAMP
     WHERE id = $3`,
    [data.followup_date, currentStatus, data.customer_id]
  );

  const res = await dbQuery(
    `SELECT cf.*, u.name as created_by_name, c.name as customer_name, c.business_name as customer_business
     FROM customer_followups cf
     JOIN customers c ON cf.customer_id = c.id
     LEFT JOIN users u ON cf.created_by = u.id
     WHERE cf.id = $1`,
    [id]
  );

  return res.rows[0];
}

export async function getUpcomingFollowups(limit: number = 10) {
  const res = await dbQuery(
    `SELECT c.id as customer_id, c.name as customer_name, c.business_name as customer_business,
            c.mobile as customer_mobile, c.status as customer_status, c.next_followup_date,
            (SELECT note FROM customer_followups WHERE customer_id = c.id ORDER BY created_at DESC LIMIT 1) as last_note
     FROM customers c
     WHERE c.next_followup_date IS NOT NULL
     ORDER BY c.next_followup_date ASC
     LIMIT $1`,
    [limit]
  );

  return res.rows;
}

export async function listAllFollowups(page: number = 1, limit: number = 10) {
  const offset = (page - 1) * limit;

  const countRes = await dbQuery('SELECT COUNT(*) as total FROM customer_followups');
  const total = parseInt(countRes.rows[0]?.total || '0', 10);

  const res = await dbQuery(
    `SELECT cf.*, c.name as customer_name, c.business_name as customer_business, u.name as created_by_name
     FROM customer_followups cf
     JOIN customers c ON cf.customer_id = c.id
     LEFT JOIN users u ON cf.created_by = u.id
     ORDER BY cf.created_at DESC
     LIMIT $1 OFFSET $2`,
    [limit, offset]
  );

  const meta: PaginationMeta = {
    page,
    limit,
    total,
    totalPages: Math.ceil(total / limit) || 1,
  };

  return {
    followups: res.rows,
    meta,
  };
}
