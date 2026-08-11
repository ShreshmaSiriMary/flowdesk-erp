import { Product, PaginationMeta } from '../types';
export interface ProductFilterParams {
    page?: number;
    limit?: number;
    search?: string;
    category?: string;
    low_stock_only?: boolean;
}
export declare function getProducts(params: ProductFilterParams): Promise<{
    products: Product[];
    meta: PaginationMeta;
}>;
export declare function getProductById(id: string): Promise<{
    product: Product;
    recentMovements: any[];
}>;
export declare function createProduct(data: Omit<Product, 'id' | 'created_at' | 'updated_at'>): Promise<Product>;
export declare function updateProduct(id: string, data: Partial<Product>): Promise<Product>;
