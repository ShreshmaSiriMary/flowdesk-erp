import { Request } from 'express';
export type UserRole = 'ADMIN' | 'SALES' | 'WAREHOUSE' | 'ACCOUNTS';
export type UserStatus = 'ACTIVE' | 'INACTIVE';
export type CustomerType = 'RETAIL' | 'WHOLESALE' | 'DISTRIBUTOR';
export type CustomerStatus = 'LEAD' | 'ACTIVE' | 'INACTIVE';
export type StockMovementType = 'IN' | 'OUT';
export type ChallanStatus = 'DRAFT' | 'CONFIRMED' | 'CANCELLED';
export interface UserTokenPayload {
    userId: string;
    name: string;
    email: string;
    role: UserRole;
}
export interface AuthenticatedRequest extends Request {
    user?: UserTokenPayload;
}
export interface User {
    id: string;
    name: string;
    email: string;
    password_hash: string;
    role: UserRole;
    status: UserStatus;
    created_at: string;
    updated_at: string;
}
export interface Customer {
    id: string;
    name: string;
    mobile: string;
    email: string;
    business_name: string;
    gst_number?: string | null;
    customer_type: CustomerType;
    address: string;
    status: CustomerStatus;
    next_followup_date?: string | null;
    notes?: string | null;
    created_at: string;
    updated_at: string;
}
export interface Product {
    id: string;
    name: string;
    sku: string;
    category: string;
    unit_price: number;
    current_stock: number;
    min_stock_alert: number;
    location: string;
    created_at: string;
    updated_at: string;
}
export interface StockMovement {
    id: string;
    product_id: string;
    quantity_changed: number;
    movement_type: StockMovementType;
    reason: string;
    created_by?: string | null;
    created_at: string;
    product_name?: string;
    created_by_name?: string;
}
export interface SalesChallanItem {
    id: string;
    challan_id: string;
    product_id: string;
    product_name_snapshot: string;
    sku_snapshot: string;
    unit_price_snapshot: number;
    quantity: number;
    line_total: number;
    created_at: string;
}
export interface SalesChallan {
    id: string;
    challan_number: string;
    customer_id: string;
    customer_name?: string;
    customer_business?: string;
    total_quantity: number;
    total_amount: number;
    status: ChallanStatus;
    created_by?: string | null;
    created_by_name?: string;
    created_at: string;
    updated_at: string;
    items?: SalesChallanItem[];
}
export interface CustomerFollowup {
    id: string;
    customer_id: string;
    note: string;
    followup_date: string;
    status_at_time: string;
    created_by?: string | null;
    created_by_name?: string;
    created_at: string;
}
export interface PaginationMeta {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
}
