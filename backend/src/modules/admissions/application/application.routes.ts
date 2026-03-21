import { Router } from "express";
import * as applicationController from "./application.controller";
import { requireTenant } from "@modules/shared/middleware";

export const applicationRoutes = Router();

/**
 * POST /api/admissions/applications
 * Submit a new application
 */
applicationRoutes.post("/", requireTenant, applicationController.submitApplication);

/**
 * GET /api/admissions/applications
 * List all applications
 */
applicationRoutes.get("/", requireTenant, applicationController.listApplications);

/**
 * GET /api/admissions/applications/:applicationId
 * Get specific application details
 */
applicationRoutes.get("/:applicationId", requireTenant, applicationController.getApplication);

/**
 * PUT /api/admissions/applications/:applicationId/status
 * Update application status
 */
applicationRoutes.put("/:applicationId/status", requireTenant, applicationController.updateApplicationStatus);
