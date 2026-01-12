import { drizzle } from 'drizzle-orm/mysql2';
import mysql from 'mysql2/promise';
import { schema } from './schema';

interface DbConfig {
  host: string;
  port: number;
  database: string;
  user: string;
  password: string;
}

let dbClient: ReturnType<typeof drizzle> | null = null;
let pool: mysql.Pool | null = null;

/**
 * Load database configuration from environment variables
 * In production, this could be extended to load from AWS Secrets Manager
 */
function loadDbConfig(): DbConfig {
  const host = process.env.DB_HOST;
  const port = parseInt(process.env.DB_PORT || '3306', 10);
  const database = process.env.DB_NAME;
  const user = process.env.DB_USER;
  const password = process.env.DB_PASSWORD;
  
  if (!host || !database || !user || !password) {
    throw new Error('Missing required database configuration');
  }
  
  return { host, port, database, user, password };
}

/**
 * Get or create database client (singleton pattern for Lambda reuse)
 * @returns Drizzle database client
 */
export function getDbClient() {
  if (dbClient) {
    return dbClient;
  }
  
  const config = loadDbConfig();
  
  // Create connection pool optimized for Lambda
  pool = mysql.createPool({
    host: config.host,
    port: config.port,
    database: config.database,
    user: config.user,
    password: config.password,
    connectionLimit: 1, // Lambda should use single connection
    waitForConnections: true,
    queueLimit: 0,
    enableKeepAlive: true,
    keepAliveInitialDelay: 0,
  });
  
  // Initialize Drizzle with pool
  dbClient = drizzle(pool, { schema, mode: 'default' });
  
  return dbClient;
}

/**
 * Close database connection (for testing or cleanup)
 */
export async function closeDbConnection() {
  if (pool) {
    await pool.end();
    pool = null;
    dbClient = null;
  }
}

