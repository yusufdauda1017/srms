import { Pool } from "pg";
import { logger } from "@utils/logger";

const adminPool = new Pool({
  host: process.env.POSTGRES_HOST || "localhost",
  port: parseInt(process.env.POSTGRES_PORT || "5432"),
  user: process.env.POSTGRES_USER || "postgres",
  password: process.env.POSTGRES_PASSWORD || "postgres",
  database: "postgres",
});

/**
 * Create a new database for an institution
 */
export async function createTenantDatabase(dbName: string): Promise<boolean> {
  const client = await adminPool.connect();
  try {
    // Check if database already exists
    const checkResult = await client.query(
      `SELECT EXISTS (SELECT 1 FROM pg_database WHERE datname = $1)`,
      [dbName]
    );

    if (checkResult.rows[0].exists) {
      logger.warn(`Database ${dbName} already exists, skipping creation`);
      return true;
    }

    // Create database
    await client.query(`CREATE DATABASE "${dbName}"`);
    logger.info(`✓ Database created: ${dbName}`);

    return true;
  } catch (error) {
    logger.error(`Error creating database ${dbName}:`, error);
    return false;
  } finally {
    client.release();
  }
}

/**
 * Delete a database for an institution
 */
export async function deleteTenantDatabase(dbName: string): Promise<boolean> {
  const client = await adminPool.connect();
  try {
    // Terminate all active connections
    await client.query(
      `SELECT pg_terminate_backend(pg_stat_activity.pid)
       FROM pg_stat_activity
       WHERE pg_stat_activity.datname = $1
       AND pid <> pg_backend_pid()`,
      [dbName]
    );

    // Delete database
    await client.query(`DROP DATABASE IF EXISTS "${dbName}"`);
    logger.info(`✓ Database deleted: ${dbName}`);

    return true;
  } catch (error) {
    logger.error(`Error deleting database ${dbName}:`, error);
    return false;
  } finally {
    client.release();
  }
}

/**
 * Check if database exists
 */
export async function tenantDatabaseExists(dbName: string): Promise<boolean> {
  const client = await adminPool.connect();
  try {
    const result = await client.query(
      `SELECT EXISTS (SELECT 1 FROM pg_database WHERE datname = $1)`,
      [dbName]
    );
    return result.rows[0].exists;
  } catch (error) {
    logger.error(`Error checking database ${dbName}:`, error);
    return false;
  } finally {
    client.release();
  }
}

/**
 * Close the admin pool
 */
export async function closeAdminPool(): Promise<void> {
  await adminPool.end();
}
