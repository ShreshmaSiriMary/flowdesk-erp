import { PaginationMeta } from '../types';
export declare function addFollowup(data: {
    customer_id: string;
    note: string;
    followup_date: string;
    status_at_time?: string;
}, userId?: string): Promise<any>;
export declare function getUpcomingFollowups(limit?: number): Promise<any[]>;
export declare function listAllFollowups(page?: number, limit?: number): Promise<{
    followups: any[];
    meta: PaginationMeta;
}>;
