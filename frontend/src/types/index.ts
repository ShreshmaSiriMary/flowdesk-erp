export type UserRole = 'ADMIN' | 'SALES' | 'WAREHOUSE' | 'ACCOUNTS';
export type CustomerType = 'RETAIL' | 'WHOLESALE' | 'DISTRIBUTOR';
export type CustomerStatus = 'LEAD' | 'ACTIVE' | 'INACTIVE';
export type ChallanStatus = 'DRAFT' | 'CONFIRMED' | 'CANCELLED';
export type StockMovementType = 'IN' | 'OUT';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  status: string;
  created_at?: string;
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
  product_name: string;
  product_sku: string;
  quantity_changed: number;
  movement_type: StockMovementType;
  reason: string;
  created_by_name?: string;
  created_at: string;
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
  current_stock?: number;
}

export interface SalesChallan {
  id: string;
  challan_number: string;
  customer_id: string;
  customer_name?: string;
  customer_business?: string;
  customer_mobile?: string;
  customer_email?: string;
  customer_address?: string;
  customer_gst?: string;
  total_quantity: number;
  total_amount: number;
  status: ChallanStatus;
  created_by_name?: string;
  created_at: string;
  updated_at: string;
  items?: SalesChallanItem[];
}

export interface CustomerFollowup {
  id: string;
  customer_id: string;
  customer_name?: string;
  customer_business?: string;
  note: string;
  followup_date: string;
  status_at_time: string;
  created_by_name?: string;
  created_at: string;
}

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface ApiResponse<T> {
  success: boolean;
  message?: string;
  data: T;
  meta?: PaginationMeta;
  errors?: { field: string; message: string }[];
}
