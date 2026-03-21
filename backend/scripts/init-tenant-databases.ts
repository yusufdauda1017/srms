/**
 * Initialize Tenant Databases for All Institutions
 * - Creates a database for each institution if it doesn't exist
 * - Applies the tenant schema (users table) to each database
 * - Updates institution record with tenant_db_name if not set
 */

import { PrismaClient } from "@prisma/client";
import { Pool } from "pg";
import * as fs from "fs";
import * as path from "path";

const platformDb = new PrismaClient();

// Tenant database connection config (matches environment)
const TENANT_DB_CONFIG = {
  host: process.env.POSTGRES_HOST || "localhost",
  port: parseInt(process.env.POSTGRES_PORT || "5432"),
  user: process.env.POSTGRES_USER || "postgres",
  password: process.env.POSTGRES_PASSWORD || "postgres",
};

/**
 * Create database if it doesn't exist
 */
async function createDatabase(dbName: string) {
  const adminPool = new Pool({
    ...TENANT_DB_CONFIG,
    database: "postgres", // Connect to default postgres db to create new db
  });

  try {
    // Check if database already exists
    const result = await adminPool.query(
      `SELECT datname FROM pg_database WHERE datname = $1`,
      [dbName]
    );

    if (result.rows.length === 0) {
      // Create the database
      await adminPool.query(`CREATE DATABASE "${dbName}"`);
      console.log(`✓ Created database: ${dbName}`);
    } else {
      console.log(`✓ Database already exists: ${dbName}`);
    }
  } catch (error) {
    console.error(`✗ Error creating database ${dbName}:`, error);
    throw error;
  } finally {
    await adminPool.end();
  }
}

/**
 * Apply tenant schema to a database
 */
async function applyTenantSchema(dbName: string) {
  const tenantPool = new Pool({
    ...TENANT_DB_CONFIG,
    database: dbName,
  });

  try {
    // Create users table if it doesn't exist
    await tenantPool.query(`
      CREATE TABLE IF NOT EXISTS users (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        email VARCHAR(255) UNIQUE NOT NULL,
        password_hash VARCHAR(255) NOT NULL,
        first_name VARCHAR(100),
        last_name VARCHAR(100),
        role VARCHAR(50) DEFAULT 'staff',
        is_active BOOLEAN DEFAULT true,
        last_login TIMESTAMP NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);

    // Create indexes
    await tenantPool.query(
      `CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);`
    );
    await tenantPool.query(
      `CREATE INDEX IF NOT EXISTS idx_users_role ON users(role);`
    );
    await tenantPool.query(
      `CREATE INDEX IF NOT EXISTS idx_users_is_active ON users(is_active);`
    );

    console.log(`✓ Applied schema to: ${dbName}`);
  } catch (error) {
    console.error(`✗ Error applying schema to ${dbName}:`, error);
    throw error;
  } finally {
    await tenantPool.end();
  }
}

/**
 * Main execution
 */
async function main() {
  try {
    console.log("🚀 Initializing tenant databases...\n");

    // Get all institutions
    const institutions = await platformDb.institution.findMany({
      select: {
        id: true,
        name: true,
        subdomain: true,
        tenant_db_name: true,
      },
    });

    console.log(`Found ${institutions.length} institutions\n`);

    for (const institution of institutions) {
      const dbName = institution.tenant_db_name || `${institution.subdomain}_db`;

      console.log(`Processing: ${institution.name} (${institution.subdomain})`);

      // Create database
      await createDatabase(dbName);

      // Apply schema
      await applyTenantSchema(dbName);

      // Update institution record if tenant_db_name was not set
      if (!institution.tenant_db_name) {
        await platformDb.institution.update({
          where: { id: institution.id },
          data: { tenant_db_name: dbName },
        });
        console.log(`✓ Updated institution record with tenant_db_name: ${dbName}`);
      }

      console.log("");
    }

    console.log("✅ All tenant databases initialized!");
  } catch (error) {
    console.error("❌ Error:", error);
    process.exit(1);
  } finally {
    await platformDb.$disconnect();
  }
}

main();
