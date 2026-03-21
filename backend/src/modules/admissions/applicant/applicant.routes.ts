import { Router } from "express";
import * as applicantController from "./applicant.controller";
import { requireTenant } from "@modules/shared/middleware";

export const applicantRoutes = Router();

/**
 * POST /api/admissions/applicants
 * Create a new applicant
 */
applicantRoutes.post("/", requireTenant, applicantController.createApplicant);

/**
 * GET /api/admissions/applicants
 * List all applicants
 */
applicantRoutes.get("/", requireTenant, applicantController.listApplicants);

/**
 * GET /api/admissions/applicants/:applicantId
 * Get specific applicant details
 */
applicantRoutes.get("/:applicantId", requireTenant, applicantController.getApplicant);
