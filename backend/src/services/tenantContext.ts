import { Institution } from "@prisma/client";
import { prisma } from "@config/database";
import { logger } from "@utils/logger";
import { redisService } from "./redis";

export interface TenantContext {
  id: string;
  subdomain: string;
  name: string;
  slug: string;
  db_host: string;
  db_port: number;
  db_name: string;
  db_user: string;
  db_password: string;
  is_active: boolean;
  created_at: Date;
}

/**
 * TenantContext Service
 * 
 * Singleton service that manages tenant context throughout the application.
 * - Detects tenant from Host header (subdomain or custom domain)
 * - Caches tenant lookup results (Redis + memory fallback)
 * - Provides tenant database connection config
 * 
 * Cache hierarchy: Redis → Memory → Database
 */
class TenantContextService {
  private memoryCache = new Map<string, TenantContext>();
  private maxMemoryCacheSize = 1000;
  private cacheKeyPrefix = "tenant:domain:";
  private cacheTTL = 3600; // 1 hour

  /**
   * Find tenant by subdomain or custom domain
   * Uses Redis → Memory → Database lookup
   */
  async findByDomain(domain: string): Promise<TenantContext | null> {
    // 1. Check memory cache first (fastest)
    if (this.memoryCache.has(domain)) {
      logger.debug(`Tenant cache HIT (memory): ${domain}`);
      return this.memoryCache.get(domain)!;
    }

    // 2. Check Redis cache
    const cacheKey = `${this.cacheKeyPrefix}${domain}`;
    if (redisService.isReady()) {
      try {
        const cached = await redisService.get<TenantContext>(cacheKey);
        if (cached) {
          logger.debug(`Tenant cache HIT (Redis): ${domain}`);
          this.setMemoryCache(domain, cached);
          return cached;
        }
      } catch (error) {
        logger.warn(`Redis lookup failed for ${domain}, falling back to DB`);
      }
    }

    // 3. Query database
    try {
      logger.debug(`Tenant cache MISS, querying database: ${domain}`);
      const subdomain = domain.split(".")[0];

      // Check if domain is a custom domain
      const customDomain = await prisma.domain.findFirst({
        where: { domain },
        include: { institution: true },
      });

      if (customDomain) {
        const context = this.institutionToContext(customDomain.institution);
        await this.cacheContext(domain, context);
        return context;
      }

      // Try by subdomain
      const institution = await prisma.institution.findFirst({
        where: {
          subdomain,
          is_active: true,
        },
      });

      if (!institution) {
        return null;
      }

      const context = this.institutionToContext(institution);
      await this.cacheContext(domain, context);
      return context;
    } catch (error) {
      logger.error(`Error finding tenant for domain ${domain}:`, error);
      return null;
    }
  }

  /**
   * Cache tenant context in both Redis and memory
   */
  private async cacheContext(domain: string, context: TenantContext): Promise<void> {
    const cacheKey = `${this.cacheKeyPrefix}${domain}`;
    
    // Set memory cache
    this.setMemoryCache(domain, context);
    
    // Set Redis cache
    if (redisService.isReady()) {
      try {
        await redisService.set(cacheKey, context, this.cacheTTL);
      } catch (error) {
        logger.warn(`Failed to cache in Redis for ${domain}:`, error);
      }
    }
  }

  /**
   * Find tenant by ID
   */
  async findById(id: string): Promise<TenantContext | null> {
    try {
      const institution = await prisma.institution.findUnique({
        where: { id },
      });

      if (!institution) {
        return null;
      }

      return this.institutionToContext(institution);
    } catch (error) {
      logger.error(`Error finding tenant by ID ${id}:`, error);
      return null;
    }
  }

  /**
   * Find tenant by subdomain
   */
  async findBySubdomain(subdomain: string): Promise<TenantContext | null> {
    try {
      const institution = await prisma.institution.findFirst({
        where: {
          subdomain,
          is_active: true,
        },
      });

      if (!institution) {
        return null;
      }

      return this.institutionToContext(institution);
    } catch (error) {
      logger.error(`Error finding tenant by subdomain ${subdomain}:`, error);
      return null;
    }
  }

  /**
   * Convert Institution record to TenantContext
   */
  private institutionToContext(institution: Institution): TenantContext {
    return {
      id: institution.id,
      subdomain: institution.subdomain,
      name: institution.name,
      slug: institution.slug,
      db_host: institution.tenant_db_host,
      db_port: institution.tenant_db_port,
      db_name: institution.tenant_db_name,
      db_user: institution.tenant_db_user,
      db_password: institution.tenant_db_password,
      is_active: institution.is_active,
      created_at: institution.created_at,
    };
  }

  /**
   * Set memory cache with size limit
   */
  private setMemoryCache(domain: string, context: TenantContext): void {
    if (this.memoryCache.size >= this.maxMemoryCacheSize) {
      const firstKey = this.memoryCache.keys().next().value;
      if (firstKey !== undefined) {
        this.memoryCache.delete(firstKey);
      }
    }
    this.memoryCache.set(domain, context);
  }

  /**
   * Invalidate tenant cache on update
   */
  async invalidateCache(domain: string): Promise<void> {
    const cacheKey = `${this.cacheKeyPrefix}${domain}`;
    
    // Clear memory cache
    this.memoryCache.delete(domain);
    
    // Clear Redis cache
    if (redisService.isReady()) {
      try {
        await redisService.delete(cacheKey);
        logger.info(`Cache invalidated for domain: ${domain}`);
      } catch (error) {
        logger.warn(`Failed to invalidate Redis cache for ${domain}:`, error);
      }
    }
  }

  /**
   * Clear all cache
   */
  async clearCache(): Promise<void> {
    this.memoryCache.clear();
    
    if (redisService.isReady()) {
      try {
        await redisService.deletePattern(`${this.cacheKeyPrefix}*`);
        logger.info("All tenant caches cleared");
      } catch (error) {
        logger.warn("Failed to clear Redis tenant caches:", error);
      }
    }
  }

  /**
   * Get cache stats
   */
  getCacheStats() {
    return {
      memoryCache: {
        size: this.memoryCache.size,
        maxSize: this.maxMemoryCacheSize,
        utilization: `${((this.memoryCache.size / this.maxMemoryCacheSize) * 100).toFixed(2)}%`,
      },
      redis: redisService.isReady() ? "connected" : "disconnected",
    };
  }
}

// Export singleton instance
export const tenantContextService = new TenantContextService();
