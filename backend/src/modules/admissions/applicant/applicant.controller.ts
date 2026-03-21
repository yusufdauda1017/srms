import { Request, Response } from "express";
import { applicantService } from "./applicant.service";
import { logger } from "@utils/logger";

/**
 * Applicant Controller
 * Handles HTTP requests for applicant operations
 */

export const createApplicant = async (req: Request, res: Response): Promise<void> => {
  try {
    const tenant = (req as any).tenant;
    const applicantData = req.body;

    const result = await applicantService.createApplicant(tenant, applicantData);
    res.status(201).json({ success: true, data: result });
  } catch (error) {
    logger.error("Error creating applicant:", error);
    res.status(500).json({ success: false, error: "Failed to create applicant" });
  }
};

export const getApplicant = async (req: Request, res: Response): Promise<void> => {
  try {
    const tenant = (req as any).tenant;
    const { applicantId } = req.params;

    const applicant = await applicantService.getApplicant(tenant, applicantId);
    res.json({ success: true, data: applicant });
  } catch (error) {
    logger.error("Error retrieving applicant:", error);
    res.status(500).json({ success: false, error: "Failed to retrieve applicant" });
  }
};

export const listApplicants = async (req: Request, res: Response): Promise<void> => {
  try {
    const tenant = (req as any).tenant;
    const filters = req.query;

    const applicants = await applicantService.listApplicants(tenant, filters);
    res.json({ success: true, data: applicants, count: applicants.length });
  } catch (error) {
    logger.error("Error listing applicants:", error);
    res.status(500).json({ success: false, error: "Failed to list applicants" });
  }
};
