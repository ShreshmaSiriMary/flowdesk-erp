"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.generateChallanNumber = generateChallanNumber;
exports.getChallans = getChallans;
exports.getChallanById = getChallanById;
exports.createChallan = createChallan;
exports.confirmChallan = confirmChallan;
exports.cancelChallan = cancelChallan;
const uuid_1 = require("uuid");
const db_1 = require("../config/db");
const errorHandler_1 = require("../middleware/errorHandler");
async function generateChallanNumber() {
    const currentYear = new Date().getFullYear();
    const prefix = `SC-${currentYear}-`;
    const res = await (0, db_1.dbQuery)(`SELECT challan_number FROM sales_challans
     WHERE challan_number LIKE $1
     ORDER BY challan_number DESC LIMIT 1`, [`${prefix}%`]);
    if (res.rows.length === 0) {
        return `${prefix}00001`;
    }
    const lastNumStr = res.rows[0].challan_number.replace(prefix, '');
    const lastNum = parseInt(lastNumStr, 10) || 0;
    const nextNum = (lastNum + 1).toString().padStart(5, '0');
    return `${prefix}${nextNum}`;
}
async function getChallans(params) {
    const page = Math.max(1, params.page || 1);
    const limit = Math.max(1, Math.min(100, params.limit || 10));
    const offset = (page - 1) * limit;
    let whereClauses = [];
    let queryParams = [];
    let paramIndex = 1;
    if (params.search && params.search.trim() !== '') {
        const searchPattern = `%${params.search.trim()}%`;
        whereClauses.push(`(sc.challan_number ILIKE $${paramIndex} OR c.name ILIKE $${paramIndex} OR c.business_name ILIKE $${paramIndex})`);
        queryParams.push(searchPattern);
        paramIndex++;
    }
    if (params.status) {
        whereClauses.push(`sc.status = $${paramIndex}`);
        queryParams.push(params.status);
        paramIndex++;
    }
    if (params.customer_id) {
        whereClauses.push(`sc.customer_id = $${paramIndex}`);
        queryParams.push(params.customer_id);
        paramIndex++;
    }
    const whereString = whereClauses.length > 0 ? `WHERE ${whereClauses.join(' AND ')}` : '';
    const countQuery = `
    SELECT COUNT(*) as total
    FROM sales_challans sc
    JOIN customers c ON sc.customer_id = c.id
    ${whereString}
  `;
    const countRes = await (0, db_1.dbQuery)(countQuery, queryParams);
    const total = parseInt(countRes.rows[0]?.total || '0', 10);
    const dataQuery = `
    SELECT sc.*, c.name as customer_name, c.business_name as customer_business, u.name as created_by_name
    FROM sales_challans sc
    JOIN customers c ON sc.customer_id = c.id
    LEFT JOIN users u ON sc.created_by = u.id
    ${whereString}
    ORDER BY sc.created_at DESC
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
        challans: dataRes.rows.map((c) => ({
            ...c,
            total_quantity: parseInt(c.total_quantity, 10),
            total_amount: parseFloat(c.total_amount),
        })),
        meta,
    };
}
async function getChallanById(id) {
    const res = await (0, db_1.dbQuery)(`SELECT sc.*, c.name as customer_name, c.business_name as customer_business, c.mobile as customer_mobile,
            c.email as customer_email, c.address as customer_address, c.gst_number as customer_gst,
            u.name as created_by_name
     FROM sales_challans sc
     JOIN customers c ON sc.customer_id = c.id
     LEFT JOIN users u ON sc.created_by = u.id
     WHERE sc.id = $1`, [id]);
    if (res.rows.length === 0) {
        throw new errorHandler_1.AppError('Sales Challan not found', 404);
    }
    const challan = res.rows[0];
    // Fetch items with snapshot values
    const itemsRes = await (0, db_1.dbQuery)(`SELECT sci.*, p.current_stock
     FROM sales_challan_items sci
     LEFT JOIN products p ON sci.product_id = p.id
     WHERE sci.challan_id = $1
     ORDER BY sci.created_at ASC`, [id]);
    return {
        challan: {
            ...challan,
            total_quantity: parseInt(challan.total_quantity, 10),
            total_amount: parseFloat(challan.total_amount),
        },
        items: itemsRes.rows.map((item) => ({
            ...item,
            unit_price_snapshot: parseFloat(item.unit_price_snapshot),
            line_total: parseFloat(item.line_total),
            quantity: parseInt(item.quantity, 10),
            current_stock: item.current_stock !== null ? parseInt(item.current_stock, 10) : 0,
        })),
    };
}
async function createChallan(data, userId) {
    return await (0, db_1.withTransaction)(async (execQuery) => {
        // Verify customer exists
        const custRes = await execQuery('SELECT id, name FROM customers WHERE id = $1', [data.customer_id]);
        if (custRes.rows.length === 0) {
            throw new errorHandler_1.AppError('Selected customer does not exist', 404);
        }
        const challanId = (0, uuid_1.v4)();
        const challanNumber = await generateChallanNumber();
        let totalQuantity = 0;
        let totalAmount = 0;
        const processedItems = [];
        // Process each item and snapshot product info
        for (const item of data.items) {
            if (item.quantity <= 0) {
                throw new errorHandler_1.AppError('Quantity must be greater than 0 for all items', 400);
            }
            const prodRes = await execQuery('SELECT id, name, sku, unit_price, current_stock FROM products WHERE id = $1', [item.product_id]);
            if (prodRes.rows.length === 0) {
                throw new errorHandler_1.AppError(`Product ID '${item.product_id}' not found`, 404);
            }
            const product = prodRes.rows[0];
            const unitPrice = parseFloat(product.unit_price);
            const lineTotal = unitPrice * item.quantity;
            totalQuantity += item.quantity;
            totalAmount += lineTotal;
            processedItems.push({
                id: (0, uuid_1.v4)(),
                product_id: product.id,
                product_name_snapshot: product.name,
                sku_snapshot: product.sku,
                unit_price_snapshot: unitPrice,
                quantity: item.quantity,
                line_total: lineTotal,
            });
        }
        // Insert sales_challans record as DRAFT (NO STOCK CHANGE)
        await execQuery(`INSERT INTO sales_challans (
        id, challan_number, customer_id, total_quantity, total_amount, status, created_by
      ) VALUES ($1, $2, $3, $4, $5, 'DRAFT', $6)`, [challanId, challanNumber, data.customer_id, totalQuantity, totalAmount, userId || null]);
        // Insert challan items
        for (const item of processedItems) {
            await execQuery(`INSERT INTO sales_challan_items (
          id, challan_id, product_id, product_name_snapshot, sku_snapshot, unit_price_snapshot, quantity, line_total
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`, [
                item.id,
                challanId,
                item.product_id,
                item.product_name_snapshot,
                item.sku_snapshot,
                item.unit_price_snapshot,
                item.quantity,
                item.line_total,
            ]);
        }
        return {
            id: challanId,
            challan_number: challanNumber,
            customer_id: data.customer_id,
            total_quantity: totalQuantity,
            total_amount: totalAmount,
            status: 'DRAFT',
            items: processedItems,
        };
    });
}
async function confirmChallan(id, userId) {
    return await (0, db_1.withTransaction)(async (execQuery) => {
        // Fetch challan
        const challanRes = await execQuery('SELECT * FROM sales_challans WHERE id = $1 FOR UPDATE', [id]);
        if (challanRes.rows.length === 0) {
            throw new errorHandler_1.AppError('Sales Challan not found', 404);
        }
        const challan = challanRes.rows[0];
        if (challan.status === 'CONFIRMED') {
            throw new errorHandler_1.AppError('This challan is already confirmed', 400);
        }
        if (challan.status === 'CANCELLED') {
            throw new errorHandler_1.AppError('Cannot confirm a cancelled challan', 400);
        }
        // Fetch items
        const itemsRes = await execQuery('SELECT * FROM sales_challan_items WHERE challan_id = $1', [id]);
        const items = itemsRes.rows;
        if (items.length === 0) {
            throw new errorHandler_1.AppError('Challan has no line items', 400);
        }
        // STEP 1: Check stock availability for EVERY product
        for (const item of items) {
            const prodRes = await execQuery('SELECT id, name, current_stock FROM products WHERE id = $1 FOR UPDATE', [item.product_id]);
            if (prodRes.rows.length === 0) {
                throw new errorHandler_1.AppError(`Product snapshot '${item.product_name_snapshot}' no longer exists in database`, 404);
            }
            const product = prodRes.rows[0];
            const availableStock = parseInt(product.current_stock, 10);
            const requestedQty = parseInt(item.quantity, 10);
            if (availableStock < requestedQty) {
                // REJECT immediately with explicit message
                throw new errorHandler_1.AppError(`Insufficient stock for '${product.name}'. Available: ${availableStock}, Requested: ${requestedQty}. Transaction aborted.`, 400);
            }
        }
        // STEP 2: All stock is available, proceed to deduct stock and record stock movements
        for (const item of items) {
            const prodRes = await execQuery('SELECT current_stock FROM products WHERE id = $1', [item.product_id]);
            const currentStock = parseInt(prodRes.rows[0].current_stock, 10);
            const requestedQty = parseInt(item.quantity, 10);
            const newStock = currentStock - requestedQty;
            // Update product current stock
            await execQuery('UPDATE products SET current_stock = $1, updated_at = CURRENT_TIMESTAMP WHERE id = $2', [newStock, item.product_id]);
            // Record OUT stock movement
            const movementId = (0, uuid_1.v4)();
            await execQuery(`INSERT INTO stock_movements (id, product_id, quantity_changed, movement_type, reason, created_by)
         VALUES ($1, $2, $3, 'OUT', $4, $5)`, [movementId, item.product_id, requestedQty, `Sales Challan ${challan.challan_number} Confirmation`, userId || null]);
        }
        // STEP 3: Update challan status to CONFIRMED
        await execQuery('UPDATE sales_challans SET status = $1, updated_at = CURRENT_TIMESTAMP WHERE id = $2', ['CONFIRMED', id]);
        return {
            id,
            challan_number: challan.challan_number,
            status: 'CONFIRMED',
            message: `Challan ${challan.challan_number} successfully confirmed and stock updated.`,
        };
    });
}
async function cancelChallan(id, userId) {
    return await (0, db_1.withTransaction)(async (execQuery) => {
        const challanRes = await execQuery('SELECT * FROM sales_challans WHERE id = $1 FOR UPDATE', [id]);
        if (challanRes.rows.length === 0) {
            throw new errorHandler_1.AppError('Sales Challan not found', 404);
        }
        const challan = challanRes.rows[0];
        if (challan.status === 'CANCELLED') {
            throw new errorHandler_1.AppError('Challan is already cancelled', 400);
        }
        // If challan was CONFIRMED, restore product stock
        if (challan.status === 'CONFIRMED') {
            const itemsRes = await execQuery('SELECT * FROM sales_challan_items WHERE challan_id = $1', [id]);
            for (const item of itemsRes.rows) {
                const prodRes = await execQuery('SELECT current_stock FROM products WHERE id = $1 FOR UPDATE', [item.product_id]);
                if (prodRes.rows.length > 0) {
                    const currentStock = parseInt(prodRes.rows[0].current_stock, 10);
                    const restoredQty = parseInt(item.quantity, 10);
                    const newStock = currentStock + restoredQty;
                    await execQuery('UPDATE products SET current_stock = $1, updated_at = CURRENT_TIMESTAMP WHERE id = $2', [newStock, item.product_id]);
                    // Record IN movement for cancelled order restoration
                    const movementId = (0, uuid_1.v4)();
                    await execQuery(`INSERT INTO stock_movements (id, product_id, quantity_changed, movement_type, reason, created_by)
             VALUES ($1, $2, $3, 'IN', $4, $5)`, [movementId, item.product_id, restoredQty, `Challan ${challan.challan_number} Cancellation Restoration`, userId || null]);
                }
            }
        }
        // Update status to CANCELLED
        await execQuery('UPDATE sales_challans SET status = $1, updated_at = CURRENT_TIMESTAMP WHERE id = $2', ['CANCELLED', id]);
        return {
            id,
            challan_number: challan.challan_number,
            status: 'CANCELLED',
            message: `Challan ${challan.challan_number} has been cancelled.`,
        };
    });
}
