import { Pool, PoolClient } from "pg";
import { TenantContext } from "@services/tenantContext";
import { logger } from "@utils/logger";

/**
 * ConnectionPoolManager
 * Manages per-tenant database connection pools
 * 
 * Each tenant gets their own PostgreSQL connection pool to ensure:
 * - Data isolation
 * - Independent transaction handling
 * - Scalable multi-tenant architecture
 */
class ConnectionPoolManager {
  private pools = new Map<string, Pool>();
  private maxPoolSize = 10;
  private idleTimeout = 30000; // 30 seconds
  private connectionTimeout = 10000; // 10 seconds (increased from 2 seconds)

  /**
   * Get or create a connection pool for a tenant
   */
  getPool(tenant: TenantContext): Pool {
    if (this.pools.has(tenant.id)) {
      return this.pools.get(tenant.id)!;
    }

    return this.createPool(tenant);
  }

  /**
   * Create a new connection pool for a tenant
   */
  private createPool(tenant: TenantContext): Pool {
    logger.info(`Creating connection pool for tenant: ${tenant.name}`);

    const pool = new Pool({
      host: tenant.db_host,
      port: tenant.db_port,
      database: tenant.db_name,
      user: tenant.db_user,
      password: tenant.db_password,
      max: this.maxPoolSize,
      idleTimeoutMillis: this.idleTimeout,
      connectionTimeoutMillis: this.connectionTimeout,
    });

    // Error handling
    pool.on("error", (err) => {
      logger.error(`Pool error for tenant ${tenant.name}:`, err);
    });

    // Connection event logging
    pool.on("connect", () => {
      logger.debug(`New connection for tenant ${tenant.name}`);
    });

    this.pools.set(tenant.id, pool);
    return pool;
  }

  /**
   * Get a client from a tenant's pool
   */
  async getClient(tenant: TenantContext): Promise<PoolClient> {
    try {
      const pool = this.getPool(tenant);
      const client = await pool.connect();
      logger.debug(`Client acquired for tenant: ${tenant.name}`);
      return client;
    } catch (error) {
      logger.error(`Failed to get client for tenant ${tenant.name}:`, error);
      throw error;
    }
  }

  /**
   * Execute query on tenant database
   */
  async query<T = any>(
    tenant: TenantContext,
    text: string,
    values?: any[]
  ): Promise<T[]> {
    const client = await this.getClient(tenant);
    try {
      const result = await client.query(text, values);
      return result.rows as T[];
    } finally {
      client.release();
    }
  }

  /**
   * Get pool statistics
   */
  getPoolStats(tenantId: string): any {
    const pool = this.pools.get(tenantId);
    if (!pool) return null;

    return {
      tenantId,
      totalCount: pool.totalCount,
      idleCount: pool.idleCount,
      waitingCount: pool.waitingCount,
      totalConnected: pool.totalCount - pool.idleCount,
    };
  }

  /**
   * Get all active pools
   */
  getActivePools(): Array<{ tenantId: string; stats: any }> {
    return Array.from(this.pools.entries()).map(([tenantId, pool]) => ({
      tenantId,
      stats: {
        totalCount: pool.totalCount,
        idleCount: pool.idleCount,
        waitingCount: pool.waitingCount,
      },
    }));
  }

  /**
   * Close a tenant's pool
   */
  async closePool(tenantId: string): Promise<void> {
    const pool = this.pools.get(tenantId);
    if (pool) {
      try {
        await pool.end();
        this.pools.delete(tenantId);
        logger.info(`Pool closed for tenant: ${tenantId}`);
      } catch (error) {
        logger.error(`Error closing pool for tenant ${tenantId}:`, error);
      }
    }
  }

  /**
   * Close all pools
   */
  async closeAllPools(): Promise<void> {
    logger.info(`Closing ${this.pools.size} tenant pools`);

    for (const [tenantId, pool] of this.pools.entries()) {
      try {
        await pool.end();
        logger.info(`Closed pool for tenant: ${tenantId}`);
      } catch (error) {
        logger.error(`Error closing pool for tenant ${tenantId}:`, error);
      }
    }

    this.pools.clear();
  }

  /**
   * Get statistics for all pools
   */
  getAllStats(): any {
    const stats: any = {};
    for (const [tenantId, pool] of this.pools.entries()) {
      stats[tenantId] = {
        totalCount: pool.totalCount,
        idleCount: pool.idleCount,
        waitingCount: pool.waitingCount,
      };
    }
    return {
      totalPools: this.pools.size,
      pools: stats,
    };
  }
}

// Export singleton instance
export const connectionPoolManager = new ConnectionPoolManager();
