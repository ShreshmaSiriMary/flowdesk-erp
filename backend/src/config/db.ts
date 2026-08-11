import fs from 'fs';
import path from 'path';
import dotenv from 'dotenv';
import { Pool, PoolClient } from 'pg';
import { PGlite } from '@electric-sql/pglite';

dotenv.config();

let pool: Pool | null = null;
let pgliteInstance: PGlite | null = null;
let isPGlite = false;

export async function initDb() {
  const dbUrl = process.env.DATABASE_URL;
  let pgConnected = false;

  if (dbUrl) {
    try {
      const testPool = new Pool({
        connectionString: dbUrl,
        connectionTimeoutMillis: 2000,
      });
      const client = await testPool.connect();
      await client.query('SELECT 1');
      client.release();
      pool = testPool;
      pgConnected = true;
      console.log('✅ Connected to external PostgreSQL database via Pool');
    } catch (err: any) {
      console.warn('⚠️ External PostgreSQL connection failed. Falling back to embedded PGlite engine.', err.message);
    }
  }

  if (!pgConnected) {
    isPGlite = true;
    const dataDir = path.join(__dirname, '../../data/pgdata');
    if (!fs.existsSync(path.dirname(dataDir))) {
      fs.mkdirSync(path.dirname(dataDir), { recursive: true });
    }
    pgliteInstance = new PGlite(dataDir);
    console.log('⚡ Initialized embedded PGlite PostgreSQL database in', dataDir);
  }

  // Execute schema DDL
  const schemaPath = path.join(__dirname, '../utils/schema.sql');
  const srcSchemaPath = path.join(__dirname, '../../src/utils/schema.sql');
  const targetPath = fs.existsSync(schemaPath) ? schemaPath : srcSchemaPath;

  if (fs.existsSync(targetPath)) {
    const schemaSql = fs.readFileSync(targetPath, 'utf8');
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

export async function dbQuery(text: string, params: any[] = []): Promise<{ rows: any[]; rowCount: number }> {
  if (!pool && !pgliteInstance) {
    await initDb();
  }

  if (pool) {
    const result = await pool.query(text, params);
    return {
      rows: result.rows,
      rowCount: result.rowCount || result.rows.length,
    };
  } else if (pgliteInstance) {
    // PGlite standard query syntax
    const res = await pgliteInstance.query(text, params);
    return {
      rows: res.rows,
      rowCount: res.rows.length,
    };
  }
  throw new Error('Database not initialized');
}

export async function withTransaction<T>(
  callback: (execQuery: (text: string, params?: any[]) => Promise<{ rows: any[]; rowCount: number }>) => Promise<T>
): Promise<T> {
  if (!pool && !pgliteInstance) {
    await initDb();
  }

  if (pool) {
    const client: PoolClient = await pool.connect();
    try {
      await client.query('BEGIN');
      const transactionExec = async (t: string, p: any[] = []) => {
        const r = await client.query(t, p);
        return { rows: r.rows, rowCount: r.rowCount || r.rows.length };
      };
      const result = await callback(transactionExec);
      await client.query('COMMIT');
      return result;
    } catch (err) {
      await client.query('ROLLBACK');
      throw err;
    } finally {
      client.release();
    }
  } else if (pgliteInstance) {
    // PGlite transaction handler
    await pgliteInstance.query('BEGIN');
    try {
      const transactionExec = async (t: string, p: any[] = []) => {
        const r = await pgliteInstance!.query(t, p);
        return { rows: r.rows, rowCount: r.rows.length };
      };
      const result = await callback(transactionExec);
      await pgliteInstance.query('COMMIT');
      return result;
    } catch (err) {
      await pgliteInstance.query('ROLLBACK');
      throw err;
    }
  }
  throw new Error('Database transaction failed: no db client');
}
