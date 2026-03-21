import { Institution } from "@prisma/client";
import { prisma } from "@config/database";
import { logger } from "@utils/logger";
import { redisService } from "./redis.service";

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
  custom_domain?: string;
  apply_domain?: string;
  has_admission_module?: boolean;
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
   * Detect portal type from domain and tenant context
   * 
   * Patterns:
   * - apply.gsu.localhost → "apply"
   * - apply.gsu.com → "apply" (if institution has apply_domain=apply.gsu.com)
   * - gsu.localhost → "admin"
   * - gsu.com → "admin"
   * - X-Portal header override (dev only)
   * 
   * @param domain - The domain being accessed
   * @param tenant - Optional tenant context (passed if already resolved)
   * @returns "admin" or "apply"
   */
  async detectPortalType(domain: string, tenant?: TenantContext): Promise<"admin" | "apply"> {
    // Allow X-Portal header to override (localhost dev only)
    // This would be passed separately via middleware
    
    // Pattern 1: apply.subdomain.localhost → always apply portal
    if (domain.startsWith("apply.") && domain.includes(".localhost")) {
      return "apply";
    }

    // Pattern 2: Check if domain matches tenant's apply_domain
    if (tenant && tenant.apply_domain && domain === tenant.apply_domain) {
      return "apply";
    }

    // Pattern 3: Look up by apply_domain in database (if tenant not provided)
    if (!tenant) {
      try {
        const applyDomainInst = await prisma.institution.findFirst({
          where: {
            apply_domain: domain,
            is_active: true,
          },
        });
        if (applyDomainInst) {
          return "apply";
        }
      } catch (error) {
        logger.warn(`Error checking apply_domain for ${domain}:`, error);
      }
    }

    // Pattern 4: Default to admin portal
    return "admin";
  }

  /**
   * Find institution by apply domain
   */
  async findByApplyDomain(applyDomain: string): Promise<TenantContext | null> {
    try {
      const institution = await prisma.institution.findFirst({
        where: {
          apply_domain: applyDomain,
          is_active: true,
        },
      });

      if (!institution) {
        return null;
      }

      return this.institutionToContext(institution);
    } catch (error) {
      logger.error(`Error finding tenant by apply_domain ${applyDomain}:`, error);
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
      custom_domain: institution.custom_domain || undefined,
      apply_domain: institution.apply_domain || undefined,
      has_admission_module: institution.has_admission_module,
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
        logger.debug(`Cache invalidated for domain: ${domain}`);
      } catch (error) {
        logger.warn(`Failed to invalidate Redis cache for ${domain}:`, error);
      }
    }
  }

  /**
   * Get cache statistics for debugging
   */
  getCacheStats(): { memoryCache: number; tenants: string[] } {
    return {
      memoryCache: this.memoryCache.size,
      tenants: Array.from(this.memoryCache.keys()),
    };
  }

  /**
   * Clear all caches
   */
  clearAllCaches(): void {
    this.memoryCache.clear();
    logger.debug("All caches cleared");
  }
}

export const tenantContextService = new TenantContextService();
