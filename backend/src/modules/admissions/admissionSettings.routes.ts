import { Router } from "express";
import {
  getAdmissionSettings,
  updateAdmissionSettings,
  getAdmissionStatus,
  openAdmissions,
  closeAdmissions,
  setApplicationFee,
} from "./admissionSettings.controller";
import { requireTenant, requireAdmissionModule } from "@modules/shared/middleware";

const router = Router();

/**
 * Admission Settings Routes
 * 
 * GET  /api/admissions/settings - Get current settings
 * GET  /api/admissions/status - Get open/closed status
 * PUT  /api/admissions/settings - Update settings
 * POST /api/admissions/open - Open admissions
 * POST /api/admissions/close - Close admissions
 * POST /api/admissions/fee - Set application fee
 */

// Require tenant context for all routes
router.use(requireTenant);

// Get admission settings
router.get("/settings", getAdmissionSettings);

// Get admission status (open/closed)
router.get("/status", getAdmissionStatus);

// Update admission settings (requires module enabled)
router.put("/settings", requireAdmissionModule, updateAdmissionSettings);

// Open admissions (requires module enabled)
router.post("/open", requireAdmissionModule, openAdmissions);

// Close admissions (requires module enabled)
router.post("/close", requireAdmissionModule, closeAdmissions);

// Set application fee (requires module enabled)
router.post("/fee", requireAdmissionModule, setApplicationFee);

export const admissionSettingsRoutes = router;
