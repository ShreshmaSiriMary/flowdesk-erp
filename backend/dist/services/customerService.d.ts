import { Customer, CustomerType, CustomerStatus, PaginationMeta } from '../types';
export interface CustomerFilterParams {
    page?: number;
    limit?: number;
    search?: string;
    status?: CustomerStatus;
    customer_type?: CustomerType;
}
export declare function getCustomers(params: CustomerFilterParams): Promise<{
    customers: Customer[];
    meta: PaginationMeta;
}>;
export declare function getCustomerById(id: string): Promise<{
    customer: Customer;
    followups: any[];
    challans: any[];
}>;
export declare function createCustomer(data: Omit<Customer, 'id' | 'created_at' | 'updated_at'>): Promise<Customer>;
export declare function updateCustomer(id: string, data: Partial<Customer>): Promise<Customer>;
export declare function deleteCustomer(id: string): Promise<{
    id: string;
}>;
