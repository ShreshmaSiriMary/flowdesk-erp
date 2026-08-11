import { z } from 'zod';

export const loginSchema = z.object({
  email: z.string().email('Invalid email address format'),
  password: z.string().min(1, 'Password is required'),
});

export const customerSchema = z.object({
  name: z.string().min(2, 'Customer name must be at least 2 characters'),
  mobile: z.string().min(7, 'Mobile number must be at least 7 digits').max(15, 'Mobile number too long'),
  email: z.string().email('Invalid email address format'),
  business_name: z.string().min(2, 'Business name is required'),
  gst_number: z.string().optional().nullable(),
  customer_type: z.enum(['RETAIL', 'WHOLESALE', 'DISTRIBUTOR']),
  address: z.string().min(5, 'Address must be at least 5 characters'),
  status: z.enum(['LEAD', 'ACTIVE', 'INACTIVE']).default('LEAD'),
  next_followup_date: z.string().optional().nullable(),
  notes: z.string().optional().nullable(),
});

export const productSchema = z.object({
  name: z.string().min(2, 'Product name is required'),
  sku: z.string().min(2, 'SKU code is required'),
  category: z.string().min(2, 'Category is required'),
  unit_price: z.number().min(0, 'Unit price cannot be negative'),
  current_stock: z.number().int().min(0, 'Stock quantity cannot be negative'),
  min_stock_alert: z.number().int().min(0, 'Minimum stock alert cannot be negative'),
  location: z.string().min(2, 'Warehouse/location is required'),
});

export const stockInSchema = z.object({
  product_id: z.string().uuid('Valid product ID required'),
  quantity_changed: z.number().int().positive('Quantity must be greater than 0'),
  reason: z.string().min(3, 'Reason for stock change is required'),
});

export const challanItemSchema = z.object({
  product_id: z.string().min(1, 'Product selection required'),
  quantity: z.number().int().positive('Quantity must be greater than 0'),
});

export const challanSchema = z.object({
  customer_id: z.string().min(1, 'Customer selection required'),
  items: z.array(challanItemSchema).min(1, 'At least one product item is required'),
});

export const followupSchema = z.object({
  customer_id: z.string().min(1, 'Customer ID is required'),
  note: z.string().min(3, 'Follow-up note content is required'),
  followup_date: z.string().min(1, 'Follow-up date is required'),
  status_at_time: z.enum(['LEAD', 'ACTIVE', 'INACTIVE']).optional(),
});
