"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getStockMovements = getStockMovements;
exports.addStockIn = addStockIn;
exports.getInventorySummary = getInventorySummary;
const uuid_1 = require("uuid");
const db_1 = require("../config/db");
const errorHandler_1 = require("../middleware/errorHandler");
async function getStockMovements(params) {
    const page = Math.max(1, params.page || 1);
    const limit = Math.max(1, Math.min(100, params.limit || 15));
    const offset = (page - 1) * limit;
    let whereClauses = [];
    let queryParams = [];
    let paramIndex = 1;
    if (params.product_id) {
        whereClauses.push(`sm.product_id = $${paramIndex}`);
        queryParams.push(params.product_id);
        paramIndex++;
    }
    if (params.movement_type) {
        whereClauses.push(`sm.movement_type = $${paramIndex}`);
        queryParams.push(params.movement_type);
        paramIndex++;
    }
    const whereString = whereClauses.length > 0 ? `WHERE ${whereClauses.join(' AND ')}` : '';
    const countQuery = `SELECT COUNT(*) as total FROM stock_movements sm ${whereString}`;
    const countRes = await (0, db_1.dbQuery)(countQuery, queryParams);
    const total = parseInt(countRes.rows[0]?.total || '0', 10);
    const dataQuery = `
    SELECT sm.*, p.name as product_name, p.sku as product_sku, u.name as created_by_name
    FROM stock_movements sm
    JOIN products p ON sm.product_id = p.id
    LEFT JOIN users u ON sm.created_by = u.id
    ${whereString}
    ORDER BY sm.created_at DESC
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
        movements: dataRes.rows,
        meta,
    };
}
async function addStockIn(productId, quantity, reason, userId) {
    if (quantity <= 0) {
        throw new errorHandler_1.AppError('Quantity must be greater than 0', 400);
    }
    return await (0, db_1.withTransaction)(async (execQuery) => {
        // Check product exists
        const prodRes = await execQuery('SELECT id, current_stock, name FROM products WHERE id = $1', [productId]);
        if (prodRes.rows.length === 0) {
            throw new errorHandler_1.AppError('Product not found', 404);
        }
        const product = prodRes.rows[0];
        const newStock = parseInt(product.current_stock, 10) + quantity;
        // Update stock
        await execQuery('UPDATE products SET current_stock = $1, updated_at = CURRENT_TIMESTAMP WHERE id = $2', [newStock, productId]);
        // Record stock movement
        const movementId = (0, uuid_1.v4)();
        await execQuery(`INSERT INTO stock_movements (id, product_id, quantity_changed, movement_type, reason, created_by)
       VALUES ($1, $2, $3, 'IN', $4, $5)`, [movementId, productId, quantity, reason, userId || null]);
        return {
            product_id: productId,
            product_name: product.name,
            previous_stock: parseInt(product.current_stock, 10),
            added_quantity: quantity,
            current_stock: newStock,
        };
    });
}
async function getInventorySummary() {
    const totalProductsRes = await (0, db_1.dbQuery)('SELECT COUNT(*) as count FROM products');
    const totalUnitsRes = await (0, db_1.dbQuery)('SELECT COALESCE(SUM(current_stock), 0) as units FROM products');
    const lowStockRes = await (0, db_1.dbQuery)('SELECT COUNT(*) as count FROM products WHERE current_stock <= min_stock_alert');
    const recentMovementsRes = await (0, db_1.dbQuery)(`SELECT sm.*, p.name as product_name, p.sku as product_sku, u.name as created_by_name
     FROM stock_movements sm
     JOIN products p ON sm.product_id = p.id
     LEFT JOIN users u ON sm.created_by = u.id
     ORDER BY sm.created_at DESC
     LIMIT 8`);
    const lowStockItemsRes = await (0, db_1.dbQuery)(`SELECT id, name, sku, category, current_stock, min_stock_alert, location
     FROM products
     WHERE current_stock <= min_stock_alert
     ORDER BY current_stock ASC`);
    return {
        totalProducts: parseInt(totalProductsRes.rows[0]?.count || '0', 10),
        totalStockUnits: parseInt(totalUnitsRes.rows[0]?.units || '0', 10),
        lowStockCount: parseInt(lowStockRes.rows[0]?.count || '0', 10),
        recentMovements: recentMovementsRes.rows,
        lowStockItems: lowStockItemsRes.rows.map((p) => ({
            ...p,
            current_stock: parseInt(p.current_stock, 10),
            min_stock_alert: parseInt(p.min_stock_alert, 10),
        })),
    };
}
