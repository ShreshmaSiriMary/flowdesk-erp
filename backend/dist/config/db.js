"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.initDb = initDb;
exports.dbQuery = dbQuery;
exports.withTransaction = withTransaction;
const fs_1 = __importDefault(require("fs"));
const path_1 = __importDefault(require("path"));
const dotenv_1 = __importDefault(require("dotenv"));
const pg_1 = require("pg");
const pglite_1 = require("@electric-sql/pglite");
dotenv_1.default.config();
let pool = null;
let pgliteInstance = null;
let isPGlite = false;
async function initDb() {
    const dbUrl = process.env.DATABASE_URL;
    let pgConnected = false;
    if (dbUrl) {
        try {
            const testPool = new pg_1.Pool({
                connectionString: dbUrl,
                connectionTimeoutMillis: 2000,
            });
            const client = await testPool.connect();
            await client.query('SELECT 1');
            client.release();
            pool = testPool;
            pgConnected = true;
            console.log('✅ Connected to external PostgreSQL database via Pool');
        }
        catch (err) {
            console.warn('⚠️ External PostgreSQL connection failed. Falling back to embedded PGlite engine.', err.message);
        }
    }
    if (!pgConnected) {
        isPGlite = true;
        const dataDir = path_1.default.join(__dirname, '../../data/pgdata');
        if (!fs_1.default.existsSync(path_1.default.dirname(dataDir))) {
            fs_1.default.mkdirSync(path_1.default.dirname(dataDir), { recursive: true });
        }
        pgliteInstance = new pglite_1.PGlite(dataDir);
        console.log('⚡ Initialized embedded PGlite PostgreSQL database in', dataDir);
    }
    // Execute schema DDL
    const schemaPath = path_1.default.join(__dirname, '../utils/schema.sql');
    const srcSchemaPath = path_1.default.join(__dirname, '../../src/utils/schema.sql');
    const targetPath = fs_1.default.existsSync(schemaPath) ? schemaPath : srcSchemaPath;
    if (fs_1.default.existsSync(targetPath)) {
        const schemaSql = fs_1.default.readFileSync(targetPath, 'utf8');
        // Split SQL statements by semicolon to ensure compatibility with all Postgres drivers
        const statements = schemaSql
            .split(';')
            .map((stmt) => stmt.trim())
            .filter((stmt) => stmt.length > 0);
        for (const stmt of statements) {
            await dbQuery(stmt);
        }
        console.log('📜 Database tables and indexes verified/created successfully.');
    }
}
async function dbQuery(text, params = []) {
    if (!pool && !pgliteInstance) {
        await initDb();
    }
    if (pool) {
        const result = await pool.query(text, params);
        return {
            rows: result.rows,
            rowCount: result.rowCount || result.rows.length,
        };
    }
    else if (pgliteInstance) {
        // PGlite standard query syntax
        const res = await pgliteInstance.query(text, params);
        return {
            rows: res.rows,
            rowCount: res.rows.length,
        };
    }
    throw new Error('Database not initialized');
}
async function withTransaction(callback) {
    if (!pool && !pgliteInstance) {
        await initDb();
    }
    if (pool) {
        const client = await pool.connect();
        try {
            await client.query('BEGIN');
            const transactionExec = async (t, p = []) => {
                const r = await client.query(t, p);
                return { rows: r.rows, rowCount: r.rowCount || r.rows.length };
            };
            const result = await callback(transactionExec);
            await client.query('COMMIT');
            return result;
        }
        catch (err) {
            await client.query('ROLLBACK');
            throw err;
        }
        finally {
            client.release();
        }
    }
    else if (pgliteInstance) {
        // PGlite transaction handler
        await pgliteInstance.query('BEGIN');
        try {
            const transactionExec = async (t, p = []) => {
                const r = await pgliteInstance.query(t, p);
                return { rows: r.rows, rowCount: r.rows.length };
            };
            const result = await callback(transactionExec);
            await pgliteInstance.query('COMMIT');
            return result;
        }
        catch (err) {
            await pgliteInstance.query('ROLLBACK');
            throw err;
        }
    }
    throw new Error('Database transaction failed: no db client');
}
