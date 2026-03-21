import { Request, Response, NextFunction } from "express";
import { tenantContextService } from "@modules/shared/services";
import { logger } from "@utils/logger";

/**
 * Tenant Detection Middleware
 *
 * Extracts tenant from Host header and injects into request context
 * Also detects portal type (admin vs apply)
 *
 * Supports:
 * - Admin Portal (default):
 *   - Subdomain: gsu.localhost, fuk.localhost
 *   - Custom domains: portal.gsu.edu.ng, ssms.fuk.ng
 * - Apply Portal:
 *   - Apply subdomain: apply.gsu.localhost, apply.fuk.localhost
 *   - Custom apply domain: apply.gsu.com, apply.fuk.ng
 * - Platform admin: admin.localhost
 */
export const tenantDetectionMiddleware = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    let host = req.headers.host || "";
    const customSubdomain = req.headers["x-tenant-subdomain"] as string | undefined;
    const portalOverride = req.headers["x-portal"] as string | undefined; // Dev override
    const adminPortal = req.headers["x-admin-portal"] as string | undefined;
    
    logger.debug(`Tenant Detection: ${req.method} ${req.path} from host: ${host}, custom-subdomain: ${customSubdomain}, admin-portal: ${adminPortal}`);

    // Extract domain without port
    let domain = host.split(":")[0];
    let portalType: "admin" | "apply" = "admin"; // Default to admin

    // Special handling for admin/platform routes
    if (domain.startsWith("admin.") || adminPortal === "true") {
      logger.debug("Platform admin access detected");
      req.tenant = undefined;
      req.portalType = "admin";
      return next();
    }

    // If proxy changed the Host header to 'localhost' but we have X-Tenant-Subdomain header,
    // use that to find the tenant (e.g., for dev server with Vite proxy)
    if ((domain === "localhost" || domain === "127.0.0.1") && customSubdomain) {
      logger.debug(`[TenantDetection] Host header changed by proxy. Using X-Tenant-Subdomain header: ${customSubdomain}`);
      domain = `${customSubdomain}.localhost`;
    }

    // Skip tenant detection for listing institutions endpoint only
    // (auth/login will use tenant context if available)
    if (req.path === "/api/institutions" && req.method === "GET") {
      logger.debug("Institutions list endpoint - skipping tenant detection");
      req.tenant = undefined;
      req.portalType = "admin";
      return next();
    }

    // Pattern detection: Check if this is an apply portal request
    // Patterns:
    // 1. apply.gsu.localhost → apply portal for gsu
    // 2. apply.gsu.com → apply portal (if it's a custom apply_domain)
    let resolvedDomain = domain;
    let isApplyPortal = false;

    // Check for apply.subdomain pattern (apply.gsu.localhost)
    if (domain.startsWith("apply.")) {
      isApplyPortal = true;
      // Extract actual subdomain: apply.gsu.localhost → gsu.localhost
      const parts = domain.split(".");
      if (parts[0] === "apply" && parts.length >= 3) {
        // Remove 'apply' prefix: apply.gsu.localhost → gsu.localhost
        resolvedDomain = parts.slice(1).join(".");
        logger.debug(`Apply portal detected for subdomain: ${resolvedDomain}`);
      }
    }

    // Find tenant by resolved domain
    let tenant = await tenantContextService.findByDomain(resolvedDomain);

    // If not found by regular domain and isApplyPortal, still apply the portal type
    // If found as apply portal domain, detect portal type
    if (!isApplyPortal && tenant) {
      const detectedPortal = await tenantContextService.detectPortalType(domain, tenant);
      portalType = detectedPortal;
    } else if (isApplyPortal) {
      portalType = "apply";
    }

    // Allow X-Portal header override for localhost dev (takes precedence)
    if (portalOverride && domain.includes("localhost")) {
      portalType = portalOverride as "admin" | "apply";
      logger.debug(`Portal type overridden via X-Portal header: ${portalType}`);
    }

    if (!tenant) {
      logger.warn(`Tenant not found for domain: ${domain} (resolved: ${resolvedDomain})`);
      // Only return error if this is an institutional route (not platform)
      if (!domain.includes("localhost") || !domain.startsWith("admin.")) {
        res.status(404).json({
          success: false,
          error: "Institution not found",
          domain,
        });
        return;
      }
      req.tenant = undefined;
      req.portalType = portalType;
      return next();
    }

    if (!tenant.is_active) {
      logger.warn(`Tenant inactive: ${tenant.name} (${tenant.id})`);
      res.status(403).json({
        success: false,
        error: "Institution is currently inactive",
      });
      return;
    }

    // Inject tenant context and portal type into request
    req.tenant = tenant;
    req.portalType = portalType;
    logger.debug(
      `✓ Tenant detected: ${tenant.name} (${tenant.id}) for domain: ${domain}, portal: ${portalType}`
    );

    next();
  } catch (error) {
    logger.error("Tenant detection middleware error:", error);
    res.status(500).json({
      success: false,
      error: "Failed to detect tenant",
    });
  }
};

/**
 * Require Tenant Middleware
 * Ensures request has valid tenant context
 * Use for tenant-specific routes
 */
export const requireTenant = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  if (!req.tenant) {
    res.status(401).json({
      success: false,
      error: "Tenant context required",
    });
    return;
  }

  if (!req.tenant.is_active) {
    res.status(403).json({
      success: false,
      error: "Institution is inactive",
    });
    return;
  }

  next();
};
