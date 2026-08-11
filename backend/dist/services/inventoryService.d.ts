import { StockMovement, PaginationMeta } from '../types';
export interface InventoryFilterParams {
    page?: number;
    limit?: number;
    product_id?: string;
    movement_type?: 'IN' | 'OUT';
}
export declare function getStockMovements(params: InventoryFilterParams): Promise<{
    movements: StockMovement[];
    meta: PaginationMeta;
}>;
export declare function addStockIn(productId: string, quantity: number, reason: string, userId?: string): Promise<{
    product_id: string;
    product_name: any;
    previous_stock: number;
    added_quantity: number;
    current_stock: number;
}>;
export declare function getInventorySummary(): Promise<{
    totalProducts: number;
    totalStockUnits: number;
    lowStockCount: number;
    recentMovements: any[];
    lowStockItems: any[];
}>;
