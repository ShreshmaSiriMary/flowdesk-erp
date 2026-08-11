"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getProducts = getProducts;
exports.getProductById = getProductById;
exports.createProduct = createProduct;
exports.updateProduct = updateProduct;
const uuid_1 = require("uuid");
const db_1 = require("../config/db");
const errorHandler_1 = require("../middleware/errorHandler");
async function getProducts(params) {
    const page = Math.max(1, params.page || 1);
    const limit = Math.max(1, Math.min(100, params.limit || 10));
    const offset = (page - 1) * limit;
    let whereClauses = [];
    let queryParams = [];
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
    const countRes = await (0, db_1.dbQuery)(`SELECT COUNT(*) as total FROM products ${whereString}`, queryParams);
    const total = parseInt(countRes.rows[0]?.total || '0', 10);
    // Data
    const dataQuery = `
    SELECT * FROM products
    ${whereString}
    ORDER BY name ASC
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
        products: dataRes.rows.map((p) => ({
            ...p,
            unit_price: parseFloat(p.unit_price),
            current_stock: parseInt(p.current_stock, 10),
            min_stock_alert: parseInt(p.min_stock_alert, 10),
        })),
        meta,
    };
}
async function getProductById(id) {
    const result = await (0, db_1.dbQuery)('SELECT * FROM products WHERE id = $1', [id]);
    if (result.rows.length === 0) {
        throw new errorHandler_1.AppError('Product not found', 404);
    }
    const p = result.rows[0];
    const product = {
        ...p,
        unit_price: parseFloat(p.unit_price),
        current_stock: parseInt(p.current_stock, 10),
        min_stock_alert: parseInt(p.min_stock_alert, 10),
    };
    // Fetch recent stock movements for this product
    const movementsRes = await (0, db_1.dbQuery)(`SELECT sm.*, u.name as created_by_name
     FROM stock_movements sm
     LEFT JOIN users u ON sm.created_by = u.id
     WHERE sm.product_id = $1
     ORDER BY sm.created_at DESC
     LIMIT 20`, [id]);
    return {
        product,
        recentMovements: movementsRes.rows,
    };
}
async function createProduct(data) {
    // Check unique SKU
    const skuCheck = await (0, db_1.dbQuery)('SELECT id FROM products WHERE LOWER(sku) = $1', [data.sku.toLowerCase()]);
    if (skuCheck.rows.length > 0) {
        throw new errorHandler_1.AppError(`Product SKU '${data.sku}' already exists. SKUs must be unique.`, 409);
    }
    const id = (0, uuid_1.v4)();
    await (0, db_1.dbQuery)(`INSERT INTO products (
      id, name, sku, category, unit_price, current_stock, min_stock_alert, location
    ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`, [
        id,
        data.name,
        data.sku.toUpperCase(),
        data.category,
        data.unit_price,
        data.current_stock || 0,
        data.min_stock_alert || 5,
        data.location,
    ]);
    // If initial stock > 0, log initial IN stock movement
    if (data.current_stock > 0) {
        const smId = (0, uuid_1.v4)();
        await (0, db_1.dbQuery)(`INSERT INTO stock_movements (id, product_id, quantity_changed, movement_type, reason)
       VALUES ($1, $2, $3, 'IN', 'Initial Stock Addition')`, [smId, id, data.current_stock]);
    }
    const res = await (0, db_1.dbQuery)('SELECT * FROM products WHERE id = $1', [id]);
    const p = res.rows[0];
    return {
        ...p,
        unit_price: parseFloat(p.unit_price),
        current_stock: parseInt(p.current_stock, 10),
        min_stock_alert: parseInt(p.min_stock_alert, 10),
    };
}
async function updateProduct(id, data) {
    const existing = await (0, db_1.dbQuery)('SELECT id, sku FROM products WHERE id = $1', [id]);
    if (existing.rows.length === 0) {
        throw new errorHandler_1.AppError('Product not found', 404);
    }
    if (data.sku && data.sku.toLowerCase() !== existing.rows[0].sku.toLowerCase()) {
        const skuCheck = await (0, db_1.dbQuery)('SELECT id FROM products WHERE LOWER(sku) = $1 AND id != $2', [data.sku.toLowerCase(), id]);
        if (skuCheck.rows.length > 0) {
            throw new errorHandler_1.AppError(`SKU '${data.sku}' is already assigned to another product.`, 409);
        }
    }
    const fields = [];
    const params = [];
    let paramIdx = 1;
    const allowedKeys = [
        'name', 'sku', 'category', 'unit_price', 'current_stock', 'min_stock_alert', 'location'
    ];
    for (const key of allowedKeys) {
        if (data[key] !== undefined) {
            fields.push(`${key} = $${paramIdx}`);
            params.push(key === 'sku' && typeof data[key] === 'string' ? data[key].toUpperCase() : data[key]);
            paramIdx++;
        }
    }
    fields.push(`updated_at = CURRENT_TIMESTAMP`);
    params.push(id);
    const updateQuery = `UPDATE products SET ${fields.join(', ')} WHERE id = $${paramIdx} RETURNING *`;
    const res = await (0, db_1.dbQuery)(updateQuery, params);
    const p = res.rows[0];
    return {
        ...p,
        unit_price: parseFloat(p.unit_price),
        current_stock: parseInt(p.current_stock, 10),
        min_stock_alert: parseInt(p.min_stock_alert, 10),
    };
}
