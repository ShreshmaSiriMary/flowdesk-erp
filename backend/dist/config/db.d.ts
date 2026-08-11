export declare function initDb(): Promise<void>;
export declare function dbQuery(text: string, params?: any[]): Promise<{
    rows: any[];
    rowCount: number;
}>;
export declare function withTransaction<T>(callback: (execQuery: (text: string, params?: any[]) => Promise<{
    rows: any[];
    rowCount: number;
}>) => Promise<T>): Promise<T>;
