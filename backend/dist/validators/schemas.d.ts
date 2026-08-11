import { z } from 'zod';
export declare const loginSchema: z.ZodObject<{
    email: z.ZodString;
    password: z.ZodString;
}, "strip", z.ZodTypeAny, {
    email: string;
    password: string;
}, {
    email: string;
    password: string;
}>;
export declare const customerSchema: z.ZodObject<{
    name: z.ZodString;
    mobile: z.ZodString;
    email: z.ZodString;
    business_name: z.ZodString;
    gst_number: z.ZodNullable<z.ZodOptional<z.ZodString>>;
    customer_type: z.ZodEnum<["RETAIL", "WHOLESALE", "DISTRIBUTOR"]>;
    address: z.ZodString;
    status: z.ZodDefault<z.ZodEnum<["LEAD", "ACTIVE", "INACTIVE"]>>;
    next_followup_date: z.ZodNullable<z.ZodOptional<z.ZodString>>;
    notes: z.ZodNullable<z.ZodOptional<z.ZodString>>;
}, "strip", z.ZodTypeAny, {
    email: string;
    status: "ACTIVE" | "INACTIVE" | "LEAD";
    name: string;
    mobile: string;
    business_name: string;
    customer_type: "RETAIL" | "WHOLESALE" | "DISTRIBUTOR";
    address: string;
    gst_number?: string | null | undefined;
    next_followup_date?: string | null | undefined;
    notes?: string | null | undefined;
}, {
    email: string;
    name: string;
    mobile: string;
    business_name: string;
    customer_type: "RETAIL" | "WHOLESALE" | "DISTRIBUTOR";
    address: string;
    status?: "ACTIVE" | "INACTIVE" | "LEAD" | undefined;
    gst_number?: string | null | undefined;
    next_followup_date?: string | null | undefined;
    notes?: string | null | undefined;
}>;
export declare const productSchema: z.ZodObject<{
    name: z.ZodString;
    sku: z.ZodString;
    category: z.ZodString;
    unit_price: z.ZodNumber;
    current_stock: z.ZodNumber;
    min_stock_alert: z.ZodNumber;
    location: z.ZodString;
}, "strip", z.ZodTypeAny, {
    name: string;
    sku: string;
    category: string;
    unit_price: number;
    current_stock: number;
    min_stock_alert: number;
    location: string;
}, {
    name: string;
    sku: string;
    category: string;
    unit_price: number;
    current_stock: number;
    min_stock_alert: number;
    location: string;
}>;
export declare const stockInSchema: z.ZodObject<{
    product_id: z.ZodString;
    quantity_changed: z.ZodNumber;
    reason: z.ZodString;
}, "strip", z.ZodTypeAny, {
    product_id: string;
    quantity_changed: number;
    reason: string;
}, {
    product_id: string;
    quantity_changed: number;
    reason: string;
}>;
export declare const challanItemSchema: z.ZodObject<{
    product_id: z.ZodString;
    quantity: z.ZodNumber;
}, "strip", z.ZodTypeAny, {
    product_id: string;
    quantity: number;
}, {
    product_id: string;
    quantity: number;
}>;
export declare const challanSchema: z.ZodObject<{
    customer_id: z.ZodString;
    items: z.ZodArray<z.ZodObject<{
        product_id: z.ZodString;
        quantity: z.ZodNumber;
    }, "strip", z.ZodTypeAny, {
        product_id: string;
        quantity: number;
    }, {
        product_id: string;
        quantity: number;
    }>, "many">;
}, "strip", z.ZodTypeAny, {
    customer_id: string;
    items: {
        product_id: string;
        quantity: number;
    }[];
}, {
    customer_id: string;
    items: {
        product_id: string;
        quantity: number;
    }[];
}>;
export declare const followupSchema: z.ZodObject<{
    customer_id: z.ZodString;
    note: z.ZodString;
    followup_date: z.ZodString;
    status_at_time: z.ZodOptional<z.ZodEnum<["LEAD", "ACTIVE", "INACTIVE"]>>;
}, "strip", z.ZodTypeAny, {
    customer_id: string;
    note: string;
    followup_date: string;
    status_at_time?: "ACTIVE" | "INACTIVE" | "LEAD" | undefined;
}, {
    customer_id: string;
    note: string;
    followup_date: string;
    status_at_time?: "ACTIVE" | "INACTIVE" | "LEAD" | undefined;
}>;
