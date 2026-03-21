import { Request, Response, NextFunction } from "express";
import { tenantContextService } from "@modules/shared/services";
import { logger } from "@utils/logger";

/**
 * Tenant Detection Middleware
 *
 * Extracts tenant from Host header and injects into request context
 *
 * Supports:
 * - Subdomain: gsu.localhost, fuk.localhost
 * - Custom domains: portal.gsu.edu.ng, ssms.fuk.ng
 * - Platform admin: admin.localhost
 */
export const tenantDetectionMiddleware = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const host = req.headers.host || "";
    const customSubdomain = req.headers["x-tenant-subdomain"] as string | undefined;
    const adminPortal = req.headers["x-admin-portal"] as string | undefined;
    
    logger.debug(`Tenant Detection: ${req.method} ${req.path} from host: ${host}, custom-subdomain: ${customSubdomain}, admin-portal: ${adminPortal}`);

    // Extract domain without port
    let domain = host.split(":")[0];

    // Special handling for admin/platform routes
    if (domain.startsWith("admin.") || adminPortal === "true") {
      logger.debug("Platform admin access detected");
      req.tenant = undefined; // Admin routes don't need tenant context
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
      return next();
    }

    // Find tenant by domain
    const tenant = await tenantContextService.findByDomain(domain);

    if (!tenant) {
      logger.warn(`Tenant not found for domain: ${domain}`);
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

    // Inject tenant context into request
    req.tenant = tenant;
    logger.debug(
      `✓ Tenant detected: ${tenant.name} (${tenant.id}) for domain: ${domain}`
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
