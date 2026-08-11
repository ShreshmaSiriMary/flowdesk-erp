"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getDashboardStats = getDashboardStats;
exports.globalSearch = globalSearch;
const db_1 = require("../config/db");
async function getDashboardStats() {
    const totalCustomersRes = await (0, db_1.dbQuery)('SELECT COUNT(*) as count FROM customers');
    const activeCustomersRes = await (0, db_1.dbQuery)("SELECT COUNT(*) as count FROM customers WHERE status = 'ACTIVE'");
    const totalProductsRes = await (0, db_1.dbQuery)('SELECT COUNT(*) as count FROM products');
    const lowStockCountRes = await (0, db_1.dbQuery)('SELECT COUNT(*) as count FROM products WHERE current_stock <= min_stock_alert');
    const totalStockUnitsRes = await (0, db_1.dbQuery)('SELECT COALESCE(SUM(current_stock), 0) as total FROM products');
    const draftChallansRes = await (0, db_1.dbQuery)("SELECT COUNT(*) as count FROM sales_challans WHERE status = 'DRAFT'");
    const confirmedChallansRes = await (0, db_1.dbQuery)("SELECT COUNT(*) as count FROM sales_challans WHERE status = 'CONFIRMED'");
    const totalRevenueRes = await (0, db_1.dbQuery)("SELECT COALESCE(SUM(total_amount), 0) as total FROM sales_challans WHERE status = 'CONFIRMED'");
    const upcomingFollowupsRes = await (0, db_1.dbQuery)('SELECT COUNT(*) as count FROM customers WHERE next_followup_date >= CURRENT_DATE');
    // Recent Challans
    const recentChallans = await (0, db_1.dbQuery)(`SELECT sc.id, sc.challan_number, sc.total_quantity, sc.total_amount, sc.status, sc.created_at,
            c.name as customer_name, c.business_name as customer_business
     FROM sales_challans sc
     JOIN customers c ON sc.customer_id = c.id
     ORDER BY sc.created_at DESC
     LIMIT 5`);
    // Recent Stock Movements
    const recentMovements = await (0, db_1.dbQuery)(`SELECT sm.id, sm.quantity_changed, sm.movement_type, sm.reason, sm.created_at,
            p.name as product_name, p.sku as product_sku, u.name as created_by_name
     FROM stock_movements sm
     JOIN products p ON sm.product_id = p.id
     LEFT JOIN users u ON sm.created_by = u.id
     ORDER BY sm.created_at DESC
     LIMIT 5`);
    // Low Stock Alerts
    const lowStockAlerts = await (0, db_1.dbQuery)(`SELECT id, name, sku, category, current_stock, min_stock_alert, location
     FROM products
     WHERE current_stock <= min_stock_alert
     ORDER BY current_stock ASC
     LIMIT 5`);
    // Upcoming Follow-up List
    const upcomingFollowupList = await (0, db_1.dbQuery)(`SELECT id, name, business_name, mobile, email, status, next_followup_date
     FROM customers
     WHERE next_followup_date IS NOT NULL
     ORDER BY next_followup_date ASC
     LIMIT 5`);
    return {
        metrics: {
            totalCustomers: parseInt(totalCustomersRes.rows[0]?.count || '0', 10),
            activeCustomers: parseInt(activeCustomersRes.rows[0]?.count || '0', 10),
            totalProducts: parseInt(totalProductsRes.rows[0]?.count || '0', 10),
            lowStockCount: parseInt(lowStockCountRes.rows[0]?.count || '0', 10),
            totalStockUnits: parseInt(totalStockUnitsRes.rows[0]?.total || '0', 10),
            draftChallans: parseInt(draftChallansRes.rows[0]?.count || '0', 10),
            confirmedChallans: parseInt(confirmedChallansRes.rows[0]?.count || '0', 10),
            totalRevenue: parseFloat(totalRevenueRes.rows[0]?.total || '0'),
            upcomingFollowups: parseInt(upcomingFollowupsRes.rows[0]?.count || '0', 10),
        },
        recentChallans: recentChallans.rows.map((c) => ({
            ...c,
            total_amount: parseFloat(c.total_amount),
            total_quantity: parseInt(c.total_quantity, 10),
        })),
        recentMovements: recentMovements.rows,
        lowStockAlerts: lowStockAlerts.rows.map((p) => ({
            ...p,
            current_stock: parseInt(p.current_stock, 10),
            min_stock_alert: parseInt(p.min_stock_alert, 10),
        })),
        upcomingFollowupList: upcomingFollowupList.rows,
    };
}
async function globalSearch(query) {
    if (!query || query.trim().length < 2) {
        return { customers: [], products: [], challans: [] };
    }
    const q = `%${query.trim()}%`;
    const customersRes = await (0, db_1.dbQuery)(`SELECT id, name, business_name, mobile, email, status
     FROM customers
     WHERE name ILIKE $1 OR business_name ILIKE $1 OR email ILIKE $1 OR mobile ILIKE $1
     LIMIT 5`, [q]);
    const productsRes = await (0, db_1.dbQuery)(`SELECT id, name, sku, category, current_stock, unit_price
     FROM products
     WHERE name ILIKE $1 OR sku ILIKE $1 OR category ILIKE $1
     LIMIT 5`, [q]);
    const challansRes = await (0, db_1.dbQuery)(`SELECT sc.id, sc.challan_number, sc.status, sc.total_amount, c.name as customer_name
     FROM sales_challans sc
     JOIN customers c ON sc.customer_id = c.id
     WHERE sc.challan_number ILIKE $1 OR c.name ILIKE $1 OR c.business_name ILIKE $1
     LIMIT 5`, [q]);
    return {
        customers: customersRes.rows,
        products: productsRes.rows.map((p) => ({ ...p, unit_price: parseFloat(p.unit_price) })),
        challans: challansRes.rows.map((c) => ({ ...c, total_amount: parseFloat(c.total_amount) })),
    };
}
