import { SalesChallan, PaginationMeta } from '../types';
export interface ChallanFilterParams {
    page?: number;
    limit?: number;
    search?: string;
    status?: string;
    customer_id?: string;
}
export declare function generateChallanNumber(): Promise<string>;
export declare function getChallans(params: ChallanFilterParams): Promise<{
    challans: SalesChallan[];
    meta: PaginationMeta;
}>;
export declare function getChallanById(id: string): Promise<{
    challan: any;
    items: any[];
}>;
export declare function createChallan(data: {
    customer_id: string;
    items: {
        product_id: string;
        quantity: number;
    }[];
}, userId?: string): Promise<{
    id: string;
    challan_number: string;
    customer_id: string;
    total_quantity: number;
    total_amount: number;
    status: string;
    items: {
        id: string;
        product_id: string;
        product_name_snapshot: string;
        sku_snapshot: string;
        unit_price_snapshot: number;
        quantity: number;
        line_total: number;
    }[];
}>;
export declare function confirmChallan(id: string, userId?: string): Promise<{
    id: string;
    challan_number: any;
    status: string;
    message: string;
}>;
export declare function cancelChallan(id: string, userId?: string): Promise<{
    id: string;
    challan_number: any;
    status: string;
    message: string;
}>;
