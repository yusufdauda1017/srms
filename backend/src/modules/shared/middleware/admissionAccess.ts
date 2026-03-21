import { Request, Response, NextFunction } from "express";
import { prisma } from "@config/database";
import { logger } from "@utils/logger";

/**
 * Admission Access Middleware
 * 
 * Checks if admission portal is open for the current institution
 * Used to gate admission-related endpoints
 * 
 * Usage:
 * router.post('/admissions/apply', admissionOpen, controller)
 */

/**
 * Require admission portal to be open
 * Checks AdmissionSettings.is_open for current tenant
 */
export const admissionOpen = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    if (!req.tenant) {
      res.status(401).json({
        success: false,
        error: "Tenant context required",
      });
      return;
    }

    // Check if admission module is enabled
    if (!req.tenant.has_admission_module) {
      res.status(403).json({
        success: false,
        error: "Admission module is not enabled for this institution",
      });
      return;
    }

    // Get admission settings for this institution
    const admissionSettings = await prisma.admissionSettings.findUnique({
      where: { institution_id: req.tenant.id },
    });

    if (!admissionSettings) {
      logger.warn(
        `No admission settings found for institution: ${req.tenant.name} (${req.tenant.id})`
      );
      res.status(403).json({
        success: false,
        error: "Admission settings not configured",
      });
      return;
    }

    // Check if admissions are open
    if (!admissionSettings.is_open) {
      const message =
        admissionSettings.close_date && new Date() > admissionSettings.close_date
          ? "Admissions have closed"
          : admissionSettings.open_date && new Date() < admissionSettings.open_date
          ? "Admissions have not yet opened"
          : "Admissions are currently closed";

      res.status(403).json({
        success: false,
        error: message,
        admissionSettings: {
          isOpen: admissionSettings.is_open,
          openDate: admissionSettings.open_date,
          closeDate: admissionSettings.close_date,
        },
      });
      return;
    }

    // Check if within date range (if dates are set)
    const now = new Date();

    if (admissionSettings.open_date && now < admissionSettings.open_date) {
      res.status(403).json({
        success: false,
        error: "Admissions have not yet opened",
        openDate: admissionSettings.open_date,
      });
      return;
    }

    if (admissionSettings.close_date && now > admissionSettings.close_date) {
      res.status(403).json({
        success: false,
        error: "Admissions have closed",
        closeDate: admissionSettings.close_date,
      });
      return;
    }

    logger.debug(
      `✓ Admission portal is open for ${req.tenant.name} (${req.tenant.id})`
    );
    next();
  } catch (error) {
    logger.error("Error checking admission settings:", error);
    res.status(500).json({
      success: false,
      error: "Failed to verify admission status",
    });
  }
};

/**
 * Optional admission check (doesn't block, just sets flag)
 * Useful for endpoints that show different content based on admission status
 */
export const checkAdmissionStatus = async (
  req: Request,
  _res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    if (!req.tenant) {
      req.admissionStatus = {
        isEnabled: false,
        isOpen: false,
      };
      return next();
    }

    const admissionSettings = await prisma.admissionSettings.findUnique({
      where: { institution_id: req.tenant.id },
    });

    const isOpen =
      admissionSettings?.is_open &&
      (!admissionSettings.open_date ||
        new Date() >= admissionSettings.open_date) &&
      (!admissionSettings.close_date || new Date() <= admissionSettings.close_date);

    req.admissionStatus = {
      isEnabled: req.tenant?.has_admission_module || false,
      isOpen: isOpen || false,
      settings: admissionSettings || undefined,
    };

    next();
  } catch (error) {
    logger.warn("Error checking admission status:", error);
    req.admissionStatus = {
      isEnabled: false,
      isOpen: false,
    };
    next();
  }
};
