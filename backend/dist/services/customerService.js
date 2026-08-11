"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getCustomers = getCustomers;
exports.getCustomerById = getCustomerById;
exports.createCustomer = createCustomer;
exports.updateCustomer = updateCustomer;
exports.deleteCustomer = deleteCustomer;
const uuid_1 = require("uuid");
const db_1 = require("../config/db");
const errorHandler_1 = require("../middleware/errorHandler");
async function getCustomers(params) {
    const page = Math.max(1, params.page || 1);
    const limit = Math.max(1, Math.min(100, params.limit || 10));
    const offset = (page - 1) * limit;
    let whereClauses = [];
    let queryParams = [];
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
    const countRes = await (0, db_1.dbQuery)(countQuery, queryParams);
    const total = parseInt(countRes.rows[0]?.total || '0', 10);
    // Data query
    const dataQuery = `
    SELECT * FROM customers
    ${whereString}
    ORDER BY created_at DESC
    LIMIT $${paramIndex} OFFSET $${paramIndex + 1}
  `;
    queryParams.push(limit, offset);
    const dataRes = await (0, db_1.dbQuery)(dataQuery, queryParams);
    const meta = {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit) || 1,
    };
    return {
        customers: dataRes.rows,
        meta,
    };
}
async function getCustomerById(id) {
    const result = await (0, db_1.dbQuery)('SELECT * FROM customers WHERE id = $1', [id]);
    if (result.rows.length === 0) {
        throw new errorHandler_1.AppError('Customer not found', 404);
    }
    const customer = result.rows[0];
    // Also fetch follow-up history
    const followupsRes = await (0, db_1.dbQuery)(`SELECT cf.*, u.name as created_by_name
     FROM customer_followups cf
     LEFT JOIN users u ON cf.created_by = u.id
     WHERE cf.customer_id = $1
     ORDER BY cf.created_at DESC`, [id]);
    // Also fetch customer sales challans overview
    const challansRes = await (0, db_1.dbQuery)(`SELECT sc.id, sc.challan_number, sc.total_quantity, sc.total_amount, sc.status, sc.created_at
     FROM sales_challans sc
     WHERE sc.customer_id = $1
     ORDER BY sc.created_at DESC
     LIMIT 10`, [id]);
    return {
        customer,
        followups: followupsRes.rows,
        challans: challansRes.rows,
    };
}
async function createCustomer(data) {
    const id = (0, uuid_1.v4)();
    await (0, db_1.dbQuery)(`INSERT INTO customers (
      id, name, mobile, email, business_name, gst_number, customer_type, address, status, next_followup_date, notes
    ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)`, [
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
    ]);
    const res = await (0, db_1.dbQuery)('SELECT * FROM customers WHERE id = $1', [id]);
    return res.rows[0];
}
async function updateCustomer(id, data) {
    const existing = await (0, db_1.dbQuery)('SELECT id FROM customers WHERE id = $1', [id]);
    if (existing.rows.length === 0) {
        throw new errorHandler_1.AppError('Customer not found', 404);
    }
    const fields = [];
    const params = [];
    let paramIdx = 1;
    const allowedKeys = [
        'name', 'mobile', 'email', 'business_name', 'gst_number',
        'customer_type', 'address', 'status', 'next_followup_date', 'notes'
    ];
    for (const key of allowedKeys) {
        if (data[key] !== undefined) {
            fields.push(`${key} = $${paramIdx}`);
            params.push(key === 'email' && typeof data[key] === 'string' ? data[key].toLowerCase() : data[key]);
            paramIdx++;
        }
    }
    fields.push(`updated_at = CURRENT_TIMESTAMP`);
    params.push(id);
    const updateQuery = `UPDATE customers SET ${fields.join(', ')} WHERE id = $${paramIdx} RETURNING *`;
    const res = await (0, db_1.dbQuery)(updateQuery, params);
    return res.rows[0];
}
async function deleteCustomer(id) {
    // Check if customer has associated confirmed challans
    const checkChallans = await (0, db_1.dbQuery)('SELECT id FROM sales_challans WHERE customer_id = $1 AND status = $2', [id, 'CONFIRMED']);
    if (checkChallans.rows.length > 0) {
        throw new errorHandler_1.AppError('Cannot delete customer with active confirmed sales challans. Consider marking status as INACTIVE.', 400);
    }
    const res = await (0, db_1.dbQuery)('DELETE FROM customers WHERE id = $1 RETURNING id', [id]);
    if (res.rows.length === 0) {
        throw new errorHandler_1.AppError('Customer not found', 404);
    }
    return { id };
}
