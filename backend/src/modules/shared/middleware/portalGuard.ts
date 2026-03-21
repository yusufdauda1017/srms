import { Request, Response, NextFunction } from "express";
import { logger } from "@utils/logger";

/**
 * Portal Guard Middleware
 * 
 * Restricts access to routes based on portal type
 * - adminPortalOnly: Only accessible from admin portal (gsu.localhost, custom_domain)
 * - applyPortalOnly: Only accessible from apply portal (apply.gsu.localhost, apply_domain)
 * 
 * Usage:
 * router.get('/institution-settings', adminPortalOnly, controller)
 * router.get('/admissions/open', applyPortalOnly, controller)
 */

/**
 * Restrict to admin portal only
 * Blocks access from apply portal (apply.subdomain or apply_domain)
 */
export const adminPortalOnly = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  if (req.portalType === "apply") {
    logger.warn(`Admin portal route accessed from apply portal: ${req.path}`);
    res.status(403).json({
      success: false,
      error: "This endpoint is only accessible from the admin portal",
      portalType: req.portalType,
    });
    return;
  }

  next();
};

/**
 * Restrict to apply portal only
 * Blocks access from admin portal
 */
export const applyPortalOnly = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  if (req.portalType !== "apply") {
    logger.warn(`Apply portal route accessed from admin portal: ${req.path}`);
    res.status(403).json({
      success: false,
      error: "This endpoint is only accessible from the apply portal",
      portalType: req.portalType,
    });
    return;
  }

  next();
};

/**
 * Require admission module to be enabled
 * Checks if institution has admission portal enabled
 */
export const requireAdmissionModule = (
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

  if (!req.tenant?.has_admission_module) {
    logger.warn(
      `Admission module not enabled for institution: ${req.tenant.name} (${req.tenant.id})`
    );
    res.status(403).json({
      success: false,
      error: "Admission module is not enabled for this institution",
      institutionId: req.tenant.id,
    });
    return;
  }

  next();
};
