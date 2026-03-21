import { Request, Response } from "express";
import { admissionSettingsService, AdmissionSettingsData } from "./admissionSettings.service";
import { logger } from "@utils/logger";

/**
 * Admission Settings Controller
 * 
 * Handles HTTP requests for managing admission settings
 */

/**
 * Get admission settings for current institution
 * GET /api/admissions/settings
 */
export const getAdmissionSettings = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    if (!req.tenant) {
      res.status(401).json({
        success: false,
        error: "Tenant context required",
      });
      return;
    }

    const settings = await admissionSettingsService.getSettings(req.tenant.id);

    if (!settings) {
      res.status(404).json({
        success: false,
        error: "Admission settings not found",
        institutionId: req.tenant.id,
      });
      return;
    }

    res.json({
      success: true,
      data: settings,
    });
  } catch (error) {
    logger.error("Error fetching admission settings:", error);
    res.status(500).json({
      success: false,
      error: "Failed to fetch admission settings",
    });
  }
};

/**
 * Update admission settings
 * PUT /api/admissions/settings
 */
export const updateAdmissionSettings = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    if (!req.tenant) {
      res.status(401).json({
        success: false,
        error: "Tenant context required",
      });
      return;
    }

    if (!req.tenant.has_admission_module) {
      res.status(403).json({
        success: false,
        error: "Admission module is not enabled for this institution",
      });
      return;
    }

    const { is_open, open_date, close_date, application_fee } = req.body;

    // Validate input
    if (typeof is_open !== "undefined" && typeof is_open !== "boolean") {
      res.status(400).json({
        success: false,
        error: "is_open must be a boolean",
      });
      return;
    }

    if (typeof application_fee !== "undefined" && typeof application_fee !== "number") {
      res.status(400).json({
        success: false,
        error: "application_fee must be a number",
      });
      return;
    }

    // Validate date range
    if (open_date && close_date) {
      const openD = new Date(open_date);
      const closeD = new Date(close_date);
      if (openD >= closeD) {
        res.status(400).json({
          success: false,
          error: "open_date must be before close_date",
        });
        return;
      }
    }

    const updateData: Partial<AdmissionSettingsData> = {};
    if (typeof is_open !== "undefined") {
      updateData.is_open = is_open;
    }
    if (open_date !== undefined) {
      updateData.open_date = open_date ? new Date(open_date) : null;
    }
    if (close_date !== undefined) {
      updateData.close_date = close_date ? new Date(close_date) : null;
    }
    if (typeof application_fee !== "undefined") {
      updateData.application_fee = application_fee;
    }

    const updated = await admissionSettingsService.updateSettings(
      req.tenant.id,
      updateData
    );

    res.json({
      success: true,
      message: "Admission settings updated successfully",
      data: updated,
    });
  } catch (error) {
    logger.error("Error updating admission settings:", error);
    res.status(500).json({
      success: false,
      error: "Failed to update admission settings",
    });
  }
};

/**
 * Get admission status (open/closed with reason)
 * GET /api/admissions/status
 */
export const getAdmissionStatus = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    if (!req.tenant) {
      res.status(401).json({
        success: false,
        error: "Tenant context required",
      });
      return;
    }

    const status = await admissionSettingsService.getAdmissionStatus(req.tenant.id);

    res.json({
      success: true,
      data: status,
    });
  } catch (error) {
    logger.error("Error fetching admission status:", error);
    res.status(500).json({
      success: false,
      error: "Failed to fetch admission status",
    });
  }
};

/**
 * Open admissions
 * POST /api/admissions/open
 */
export const openAdmissions = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    if (!req.tenant) {
      res.status(401).json({
        success: false,
        error: "Tenant context required",
      });
      return;
    }

    if (!req.tenant.has_admission_module) {
      res.status(403).json({
        success: false,
        error: "Admission module is not enabled",
      });
      return;
    }

    const { openDate, closeDate } = req.body;

    const settings = await admissionSettingsService.openAdmissions(req.tenant.id, {
      openDate: openDate ? new Date(openDate) : undefined,
      closeDate: closeDate ? new Date(closeDate) : undefined,
    });

    res.json({
      success: true,
      message: "Admissions opened successfully",
      data: settings,
    });
  } catch (error) {
    logger.error("Error opening admissions:", error);
    res.status(500).json({
      success: false,
      error: "Failed to open admissions",
    });
  }
};

/**
 * Close admissions
 * POST /api/admissions/close
 */
export const closeAdmissions = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    if (!req.tenant) {
      res.status(401).json({
        success: false,
        error: "Tenant context required",
      });
      return;
    }

    if (!req.tenant.has_admission_module) {
      res.status(403).json({
        success: false,
        error: "Admission module is not enabled",
      });
      return;
    }

    const settings = await admissionSettingsService.closeAdmissions(req.tenant.id);

    res.json({
      success: true,
      message: "Admissions closed successfully",
      data: settings,
    });
  } catch (error) {
    logger.error("Error closing admissions:", error);
    res.status(500).json({
      success: false,
      error: "Failed to close admissions",
    });
  }
};

/**
 * Set application fee
 * POST /api/admissions/fee
 */
export const setApplicationFee = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    if (!req.tenant) {
      res.status(401).json({
        success: false,
        error: "Tenant context required",
      });
      return;
    }

    if (!req.tenant.has_admission_module) {
      res.status(403).json({
        success: false,
        error: "Admission module is not enabled",
      });
      return;
    }

    const { fee } = req.body;

    if (typeof fee !== "number" || fee < 0) {
      res.status(400).json({
        success: false,
        error: "fee must be a non-negative number",
      });
      return;
    }

    const settings = await admissionSettingsService.setApplicationFee(
      req.tenant.id,
      fee
    );

    res.json({
      success: true,
      message: "Application fee set successfully",
      data: settings,
    });
  } catch (error) {
    logger.error("Error setting application fee:", error);
    res.status(500).json({
      success: false,
      error: "Failed to set application fee",
    });
  }
};
