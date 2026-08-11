export declare function getDashboardStats(): Promise<{
    metrics: {
        totalCustomers: number;
        activeCustomers: number;
        totalProducts: number;
        lowStockCount: number;
        totalStockUnits: number;
        draftChallans: number;
        confirmedChallans: number;
        totalRevenue: number;
        upcomingFollowups: number;
    };
    recentChallans: any[];
    recentMovements: any[];
    lowStockAlerts: any[];
    upcomingFollowupList: any[];
}>;
export declare function globalSearch(query: string): Promise<{
    customers: any[];
    products: any[];
    challans: any[];
}>;
