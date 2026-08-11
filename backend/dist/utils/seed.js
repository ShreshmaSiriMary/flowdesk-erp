"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.seedDatabase = seedDatabase;
const db_1 = require("../config/db");
const password_1 = require("./password");
async function seedDatabase() {
    console.log('🌱 Starting FlowDesk ERP Database Seeding...');
    await (0, db_1.initDb)();
    // 1. Seed Users
    console.log('👤 Seeding 4 Role-Based Users...');
    const commonPassword = await (0, password_1.hashPassword)('Password123!');
    const users = [
        {
            id: 'usr-admin-001',
            name: 'System Admin',
            email: 'admin@flowdesk.com',
            password_hash: commonPassword,
            role: 'ADMIN',
            status: 'ACTIVE',
        },
        {
            id: 'usr-sales-001',
            name: 'Priya Sharma (Sales)',
            email: 'sales@flowdesk.com',
            password_hash: commonPassword,
            role: 'SALES',
            status: 'ACTIVE',
        },
        {
            id: 'usr-warehouse-001',
            name: 'Rajesh Kumar (Warehouse)',
            email: 'warehouse@flowdesk.com',
            password_hash: commonPassword,
            role: 'WAREHOUSE',
            status: 'ACTIVE',
        },
        {
            id: 'usr-accounts-001',
            name: 'Anita Desai (Accounts)',
            email: 'accounts@flowdesk.com',
            password_hash: commonPassword,
            role: 'ACCOUNTS',
            status: 'ACTIVE',
        },
    ];
    for (const u of users) {
        await (0, db_1.dbQuery)(`INSERT INTO users (id, name, email, password_hash, role, status)
       VALUES ($1, $2, $3, $4, $5, $6)
       ON CONFLICT (email) DO UPDATE SET
       name = EXCLUDED.name, password_hash = EXCLUDED.password_hash, role = EXCLUDED.role, status = EXCLUDED.status`, [u.id, u.name, u.email, u.password_hash, u.role, u.status]);
    }
    // 2. Seed 10 Customers
    console.log('🏢 Seeding 10 Customers...');
    const customers = [
        {
            id: 'cust-001',
            name: 'Vikram Mehta',
            mobile: '+91 98200 12345',
            email: 'vikram@apexdistributors.com',
            business_name: 'Apex Wholesale & Distributors',
            gst_number: '27AAACA12341Z5',
            customer_type: 'DISTRIBUTOR',
            address: 'Plot 45, Industrial Estate, MIDC Andheri East, Mumbai, Maharashtra 400093',
            status: 'ACTIVE',
            next_followup_date: '2026-08-15',
            notes: 'Key distributor for West Zone. Interested in quarterly bulk discounts.',
        },
        {
            id: 'cust-002',
            name: 'Suresh Patel',
            mobile: '+91 98980 54321',
            email: 'suresh@pateltraders.in',
            business_name: 'Patel Hardware & Electricals',
            gst_number: '24BBBCP98762Z1',
            customer_type: 'WHOLESALE',
            address: 'GIDC Phase 2, Vatva, Ahmedabad, Gujarat 382445',
            status: 'ACTIVE',
            next_followup_date: '2026-08-14',
            notes: 'Regular buyer of heavy-duty industrial fasteners.',
        },
        {
            id: 'cust-003',
            name: 'Rohan Gupta',
            mobile: '+91 97110 88990',
            email: 'rohan@guptaenterprises.co.in',
            business_name: 'Gupta Enterprises & Retail',
            gst_number: '07CCCCG54323Z9',
            customer_type: 'RETAIL',
            address: 'Shop 12, Main Market, Okhla Industrial Area Phase 3, New Delhi 110020',
            status: 'ACTIVE',
            next_followup_date: '2026-08-20',
            notes: 'Weekly cash-and-carry retail order customer.',
        },
        {
            id: 'cust-004',
            name: 'Kavita Reddy',
            mobile: '+91 94400 33445',
            email: 'kavita@deccanlogistics.com',
            business_name: 'Deccan Supply Chain Co.',
            gst_number: '36DDDDD11224Z8',
            customer_type: 'DISTRIBUTOR',
            address: 'Autonagar, Vijayawada, Andhra Pradesh 520007',
            status: 'ACTIVE',
            next_followup_date: '2026-08-18',
            notes: 'Requested product catalog update and custom packaging specifications.',
        },
        {
            id: 'cust-005',
            name: 'Amit Joshi',
            mobile: '+91 93220 77665',
            email: 'amit@joshihardware.com',
            business_name: 'Joshi Industrial Mart',
            gst_number: '27EEEEE99885Z2',
            customer_type: 'WHOLESALE',
            address: '102 Industrial Galli, Bhosari, Pune, Maharashtra 411026',
            status: 'LEAD',
            next_followup_date: '2026-08-13',
            notes: 'New prospective lead from Pune Trade Expo 2026. Needs price quotation.',
        },
        {
            id: 'cust-006',
            name: 'Harpreet Singh',
            mobile: '+91 98140 66554',
            email: 'harpreet@singhauto.in',
            business_name: 'Singh Auto Components',
            gst_number: '03FFFFF66556Z3',
            customer_type: 'WHOLESALE',
            address: 'Focal Point Phase 5, Ludhiana, Punjab 141010',
            status: 'ACTIVE',
            next_followup_date: '2026-08-22',
            notes: 'High volume automotive fastener supplier.',
        },
        {
            id: 'cust-007',
            name: 'Meenakshi Sundaram',
            mobile: '+91 94440 22110',
            email: 'meena@chennaisupply.com',
            business_name: 'Chennai Packaging & Tools',
            gst_number: '33GGGGG44337Z4',
            customer_type: 'DISTRIBUTOR',
            address: 'Ambattur Industrial Estate, Chennai, Tamil Nadu 600058',
            status: 'ACTIVE',
            next_followup_date: '2026-08-16',
            notes: 'South zone distribution partner for safety gear.',
        },
        {
            id: 'cust-008',
            name: 'Deepak Roy',
            mobile: '+91 98300 99887',
            email: 'deepak@roytraders.org',
            business_name: 'Roy Hardware Stores',
            gst_number: '19HHHHH33228Z6',
            customer_type: 'RETAIL',
            address: 'Strand Road, Burrabazar, Kolkata, West Bengal 700007',
            status: 'LEAD',
            next_followup_date: '2026-08-19',
            notes: 'Inquired about credit terms (30 days payment cycle).',
        },
        {
            id: 'cust-009',
            name: 'Anjali Nair',
            mobile: '+91 98470 11223',
            email: 'anjali@keralasolutions.in',
            business_name: 'Kerala Industrial Solutions',
            gst_number: '32IIIII22119Z7',
            customer_type: 'WHOLESALE',
            address: 'Kinfra Park, Kalamassery, Kochi, Kerala 683503',
            status: 'INACTIVE',
            next_followup_date: null,
            notes: 'Account currently inactive due to store relocation.',
        },
        {
            id: 'cust-010',
            name: 'Manoj Choudhury',
            mobile: '+91 94370 55443',
            email: 'manoj@orissa-metals.com',
            business_name: 'Kalinga Metal Works',
            gst_number: '21JJJJJ11000Z0',
            customer_type: 'WHOLESALE',
            address: 'Rasulgarh Industrial Area, Bhubaneswar, Odisha 751010',
            status: 'ACTIVE',
            next_followup_date: '2026-08-25',
            notes: 'Consistently clears invoices within 7 days.',
        },
    ];
    for (const c of customers) {
        await (0, db_1.dbQuery)(`INSERT INTO customers (id, name, mobile, email, business_name, gst_number, customer_type, address, status, next_followup_date, notes)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
       ON CONFLICT (id) DO NOTHING`, [c.id, c.name, c.mobile, c.email, c.business_name, c.gst_number, c.customer_type, c.address, c.status, c.next_followup_date, c.notes]);
    }
    // 3. Seed 15 Products
    console.log('📦 Seeding 15 Products...');
    const products = [
        {
            id: 'prod-001',
            name: 'Heavy Duty Hex Bolt M12x50mm (Pack of 100)',
            sku: 'BOLT-HEX-M12-50',
            category: 'Fasteners',
            unit_price: 450.00,
            current_stock: 120,
            min_stock_alert: 25,
            location: 'Rack A-12, Bin 04',
        },
        {
            id: 'prod-002',
            name: 'Stainless Steel Washer M12 (Pack of 500)',
            sku: 'WSH-SS-M12-500',
            category: 'Fasteners',
            unit_price: 320.00,
            current_stock: 18, // LOW STOCK ALERT TRIGGER
            min_stock_alert: 30,
            location: 'Rack A-14, Bin 02',
        },
        {
            id: 'prod-003',
            name: 'Industrial Corrugated Packaging Box (500x400x300mm)',
            sku: 'BOX-CORR-504030',
            category: 'Packaging',
            unit_price: 85.00,
            current_stock: 450,
            min_stock_alert: 100,
            location: 'Warehouse B, Zone 3',
        },
        {
            id: 'prod-004',
            name: 'Heavy Duty Stretch Wrap Film Roll 500mm (23 Micron)',
            sku: 'FILM-STRETCH-500',
            category: 'Packaging',
            unit_price: 650.00,
            current_stock: 8, // LOW STOCK ALERT TRIGGER
            min_stock_alert: 15,
            location: 'Warehouse B, Zone 1',
        },
        {
            id: 'prod-005',
            name: 'Digital Vernier Caliper 150mm Stainless Steel',
            sku: 'TL-CALIPER-150',
            category: 'Hardware',
            unit_price: 1850.00,
            current_stock: 40,
            min_stock_alert: 10,
            location: 'Secure Cabinet C-01',
        },
        {
            id: 'prod-006',
            name: 'Industrial Safety Helmet Yellow (CE Certified)',
            sku: 'SAF-HELMET-YEL',
            category: 'Industrial Safety',
            unit_price: 380.00,
            current_stock: 85,
            min_stock_alert: 20,
            location: 'Rack S-01',
        },
        {
            id: 'prod-007',
            name: 'Heavy Duty Nitrile Work Gloves (Box of 100 Pairs)',
            sku: 'SAF-GLOVE-NIT-L',
            category: 'Industrial Safety',
            unit_price: 920.00,
            current_stock: 4, // LOW STOCK ALERT TRIGGER
            min_stock_alert: 10,
            location: 'Rack S-03',
        },
        {
            id: 'prod-008',
            name: 'Pneumatic Impact Wrench 1/2 Inch Drive',
            sku: 'TL-WRN-IMPACT-12',
            category: 'Hardware',
            unit_price: 4200.00,
            current_stock: 22,
            min_stock_alert: 5,
            location: 'Rack H-05',
        },
        {
            id: 'prod-009',
            name: 'High Performance LED Warehouse Bay Light 150W',
            sku: 'ELEC-LED-150W',
            category: 'Electronics',
            unit_price: 3100.00,
            current_stock: 35,
            min_stock_alert: 10,
            location: 'Rack E-02',
        },
        {
            id: 'prod-010',
            name: 'Digital Multimeter Auto Ranging 1000V',
            sku: 'ELEC-MM-AUTO1000',
            category: 'Electronics',
            unit_price: 1450.00,
            current_stock: 60,
            min_stock_alert: 15,
            location: 'Rack E-04',
        },
        {
            id: 'prod-011',
            name: 'Self-Tapping Wood Screws 4x40mm (Box of 1000)',
            sku: 'SCR-WOOD-440',
            category: 'Fasteners',
            unit_price: 540.00,
            current_stock: 95,
            min_stock_alert: 20,
            location: 'Rack A-08',
        },
        {
            id: 'prod-012',
            name: 'Hydraulic Hand Pallet Truck 2.5 Ton Capacity',
            sku: 'EQUIP-PALLET-25T',
            category: 'Hardware',
            unit_price: 16500.00,
            current_stock: 5,
            min_stock_alert: 2,
            location: 'Main Floor Bay 1',
        },
        {
            id: 'prod-013',
            name: 'Industrial Heavy Duty Duct Tape 50mm x 50m',
            sku: 'PKG-TAPE-DUCT-50',
            category: 'Packaging',
            unit_price: 240.00,
            current_stock: 140,
            min_stock_alert: 30,
            location: 'Warehouse B, Zone 2',
        },
        {
            id: 'prod-014',
            name: 'Steel Toe Safety Shoes Size 9 (EN ISO 20345)',
            sku: 'SAF-SHOES-SZ9',
            category: 'Industrial Safety',
            unit_price: 1650.00,
            current_stock: 30,
            min_stock_alert: 8,
            location: 'Rack S-05',
        },
        {
            id: 'prod-015',
            name: 'Adjustable Torque Wrench 20-210 Nm',
            sku: 'TL-WRN-TORQUE-210',
            category: 'Hardware',
            unit_price: 2850.00,
            current_stock: 15,
            min_stock_alert: 4,
            location: 'Cabinet C-02',
        },
    ];
    for (const p of products) {
        await (0, db_1.dbQuery)(`INSERT INTO products (id, name, sku, category, unit_price, current_stock, min_stock_alert, location)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
       ON CONFLICT (id) DO NOTHING`, [p.id, p.name, p.sku, p.category, p.unit_price, p.current_stock, p.min_stock_alert, p.location]);
        // Initial stock movement record
        await (0, db_1.dbQuery)(`INSERT INTO stock_movements (id, product_id, quantity_changed, movement_type, reason, created_by)
       VALUES ($1, $2, $3, 'IN', 'Initial Stock Addition', 'usr-warehouse-001')
       ON CONFLICT (id) DO NOTHING`, [`sm-init-${p.id}`, p.id, p.current_stock]);
    }
    // 4. Seed Follow-ups
    console.log('📅 Seeding Customer Follow-up History...');
    const followups = [
        {
            id: 'flw-001',
            customer_id: 'cust-001',
            note: 'Discussed bulk shipment discount for Hex Bolts & packaging material. Client requested official invoice breakdown.',
            followup_date: '2026-08-15',
            status_at_time: 'ACTIVE',
            created_by: 'usr-sales-001',
        },
        {
            id: 'flw-002',
            customer_id: 'cust-002',
            note: 'Confirmed receipt of previous order SC-2026-00001. Client expressed satisfaction with fast dispatch.',
            followup_date: '2026-08-14',
            status_at_time: 'ACTIVE',
            created_by: 'usr-sales-001',
        },
        {
            id: 'flw-003',
            customer_id: 'cust-005',
            note: 'Initial phone call following up Pune Expo contact. Sent PDF product price list.',
            followup_date: '2026-08-13',
            status_at_time: 'LEAD',
            created_by: 'usr-sales-001',
        },
    ];
    for (const f of followups) {
        await (0, db_1.dbQuery)(`INSERT INTO customer_followups (id, customer_id, note, followup_date, status_at_time, created_by)
       VALUES ($1, $2, $3, $4, $5, $6)
       ON CONFLICT (id) DO NOTHING`, [f.id, f.customer_id, f.note, f.followup_date, f.status_at_time, f.created_by]);
    }
    // 5. Seed Sales Challans (One Confirmed, One Draft)
    console.log('📜 Seeding Sales Challans...');
    const challan1Id = 'sc-001';
    await (0, db_1.dbQuery)(`INSERT INTO sales_challans (id, challan_number, customer_id, total_quantity, total_amount, status, created_by)
     VALUES ($1, 'SC-2026-00001', 'cust-002', 10, 4500.00, 'CONFIRMED', 'usr-sales-001')
     ON CONFLICT (id) DO NOTHING`, [challan1Id]);
    await (0, db_1.dbQuery)(`INSERT INTO sales_challan_items (id, challan_id, product_id, product_name_snapshot, sku_snapshot, unit_price_snapshot, quantity, line_total)
     VALUES ($1, $2, 'prod-001', 'Heavy Duty Hex Bolt M12x50mm (Pack of 100)', 'BOLT-HEX-M12-50', 450.00, 10, 4500.00)
     ON CONFLICT (id) DO NOTHING`, ['sci-001', challan1Id]);
    const challan2Id = 'sc-002';
    await (0, db_1.dbQuery)(`INSERT INTO sales_challans (id, challan_number, customer_id, total_quantity, total_amount, status, created_by)
     VALUES ($1, 'SC-2026-00002', 'cust-001', 5, 9250.00, 'DRAFT', 'usr-sales-001')
     ON CONFLICT (id) DO NOTHING`, [challan2Id]);
    await (0, db_1.dbQuery)(`INSERT INTO sales_challan_items (id, challan_id, product_id, product_name_snapshot, sku_snapshot, unit_price_snapshot, quantity, line_total)
     VALUES ($1, $2, 'prod-005', 'Digital Vernier Caliper 150mm Stainless Steel', 'TL-CALIPER-150', 1850.00, 5, 9250.00)
     ON CONFLICT (id) DO NOTHING`, ['sci-002', challan2Id]);
    console.log('✅ FlowDesk ERP Database Seeded Successfully!');
}
