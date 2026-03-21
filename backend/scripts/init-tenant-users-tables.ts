/**
 * Initialize Users Table in Tenant Databases
 * Creates the users table schema for all institution databases
 */

import { Pool } from "pg";

const DB_CONFIG = {
  host: "localhost",
  port: 5432,
  user: "postgres",
  password: "postgres",
};

async function createUsersTableInDatabase(dbName: string) {
  const pool = new Pool({
    ...DB_CONFIG,
    database: dbName,
  });

  try {
    console.log(`\n📦 Creating users table in ${dbName}...`);

    // Create users table
    await pool.query(`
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

    console.log(`  ✓ Created users table`);

    // Create indexes
    await pool.query(
      `CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);`
    );
    console.log(`  ✓ Created email index`);

    await pool.query(
      `CREATE INDEX IF NOT EXISTS idx_users_role ON users(role);`
    );
    console.log(`  ✓ Created role index`);

    await pool.query(
      `CREATE INDEX IF NOT EXISTS idx_users_is_active ON users(is_active);`
    );
    console.log(`  ✓ Created is_active index`);

    console.log(`✅ ${dbName} is ready!`);
  } catch (error: any) {
    console.error(`  ❌ Error in ${dbName}: ${error.message}`);
  } finally {
    await pool.end();
  }
}

async function main() {
  console.log("🚀 Initializing tenant database schemas...");

  // Initialize all tenant databases
  const tenantDatabases = ["gsu_db", "fuk_db"];

  for (const dbName of tenantDatabases) {
    await createUsersTableInDatabase(dbName);
  }

  console.log(
    "\n✅ All tenant databases initialized and ready for data entry!"
  );
}

main();
