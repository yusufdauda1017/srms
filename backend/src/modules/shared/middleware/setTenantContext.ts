import { Request, Response, NextFunction } from "express";
import { logger } from "@utils/logger";

/**
 * Set Tenant Context Middleware
 * 
 * Enforces that all institutional routes MUST have a valid tenant context.
 * This middleware runs AFTER tenant detection and validates that the tenant exists.
 */
export const setTenantContextMiddleware = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const adminPortal = req.headers["x-admin-portal"] as string | undefined;

    // Admin portal can access all routes (no tenant context requirement)
    if (adminPortal === "true") {
      logger.debug("Admin portal access - skipping tenant context requirement");
      return next();
    }

    // Skip for platform routes (auth, institution list only, health)
    // Be specific: /api/institutions alone (not /api/institutions/:id/*)
    if (
      req.path.startsWith("/api/auth") ||
      req.path === "/api/institutions" ||
      req.path.startsWith("/api/institutions?") ||
      req.path === "/api/health"
    ) {
      logger.debug("Platform/admin route - skipping tenant context requirement");
      return next();
    }

    // Institutional routes REQUIRE a tenant context
    if (!req.tenant) {
      logger.warn(`Institutional route without tenant context: ${req.method} ${req.path}`);
      res.status(401).json({
        success: false,
        error: "Tenant context required for this operation",
        code: "MISSING_TENANT_CONTEXT",
      });
      return;
    }

    // Tenant must be active
    if (!req.tenant.is_active) {
      logger.warn(`Inactive tenant accessed: ${req.tenant.id}`);
      res.status(403).json({
        success: false,
        error: "This institution is currently inactive",
        code: "INACTIVE_INSTITUTION",
      });
      return;
    }

    logger.debug(`✓ Tenant context set: ${req.tenant.name} (${req.tenant.id})`);
    next();
  } catch (error) {
    logger.error("Set tenant context middleware error:", error);
    res.status(500).json({
      success: false,
      error: "Failed to set tenant context",
    });
  }
};

/**
 * Check Tenant Access Helper
 * 
 * Verifies that the requesting tenant has access to a specific resource.
 * Use this on endpoints that accept resource IDs.
 */
export function checkTenantAccess(
  req: Request,
  resourceTenantId: string | undefined,
  resourceType: string = "resource"
): boolean {
  if (!req.tenant) {
    logger.warn(`Access denied: no tenant context for ${resourceType}`);
    return false;
  }

  if (!resourceTenantId) {
    logger.warn(`Access denied: no tenant ID on ${resourceType}`);
    return false;
  }

  if (req.tenant.id !== resourceTenantId) {
    logger.warn(
      `Access denied: tenant ${req.tenant.id} tried to access ${resourceType} owned by ${resourceTenantId}`
    );
    return false;
  }

  return true;
}

/**
 * Optional Tenant Middleware
 * Some routes can work with OR without tenant context
 */
export const optionalTenant = (
  _req: Request,
  _res: Response,
  next: NextFunction
): void => {
  // Tenant is already detected and set by tenantDetectionMiddleware
  // This is just a marker that tenant is optional for this route
  next();
};
