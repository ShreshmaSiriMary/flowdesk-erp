"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.followupSchema = exports.challanSchema = exports.challanItemSchema = exports.stockInSchema = exports.productSchema = exports.customerSchema = exports.loginSchema = void 0;
const zod_1 = require("zod");
exports.loginSchema = zod_1.z.object({
    email: zod_1.z.string().email('Invalid email address format'),
    password: zod_1.z.string().min(1, 'Password is required'),
});
exports.customerSchema = zod_1.z.object({
    name: zod_1.z.string().min(2, 'Customer name must be at least 2 characters'),
    mobile: zod_1.z.string().min(7, 'Mobile number must be at least 7 digits').max(15, 'Mobile number too long'),
    email: zod_1.z.string().email('Invalid email address format'),
    business_name: zod_1.z.string().min(2, 'Business name is required'),
    gst_number: zod_1.z.string().optional().nullable(),
    customer_type: zod_1.z.enum(['RETAIL', 'WHOLESALE', 'DISTRIBUTOR']),
    address: zod_1.z.string().min(5, 'Address must be at least 5 characters'),
    status: zod_1.z.enum(['LEAD', 'ACTIVE', 'INACTIVE']).default('LEAD'),
    next_followup_date: zod_1.z.string().optional().nullable(),
    notes: zod_1.z.string().optional().nullable(),
});
exports.productSchema = zod_1.z.object({
    name: zod_1.z.string().min(2, 'Product name is required'),
    sku: zod_1.z.string().min(2, 'SKU code is required'),
    category: zod_1.z.string().min(2, 'Category is required'),
    unit_price: zod_1.z.number().min(0, 'Unit price cannot be negative'),
    current_stock: zod_1.z.number().int().min(0, 'Stock quantity cannot be negative'),
    min_stock_alert: zod_1.z.number().int().min(0, 'Minimum stock alert cannot be negative'),
    location: zod_1.z.string().min(2, 'Warehouse/location is required'),
});
exports.stockInSchema = zod_1.z.object({
    product_id: zod_1.z.string().uuid('Valid product ID required'),
    quantity_changed: zod_1.z.number().int().positive('Quantity must be greater than 0'),
    reason: zod_1.z.string().min(3, 'Reason for stock change is required'),
});
exports.challanItemSchema = zod_1.z.object({
    product_id: zod_1.z.string().min(1, 'Product selection required'),
    quantity: zod_1.z.number().int().positive('Quantity must be greater than 0'),
});
exports.challanSchema = zod_1.z.object({
    customer_id: zod_1.z.string().min(1, 'Customer selection required'),
    items: zod_1.z.array(exports.challanItemSchema).min(1, 'At least one product item is required'),
});
exports.followupSchema = zod_1.z.object({
    customer_id: zod_1.z.string().min(1, 'Customer ID is required'),
    note: zod_1.z.string().min(3, 'Follow-up note content is required'),
    followup_date: zod_1.z.string().min(1, 'Follow-up date is required'),
    status_at_time: zod_1.z.enum(['LEAD', 'ACTIVE', 'INACTIVE']).optional(),
});
