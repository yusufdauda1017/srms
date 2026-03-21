import { Request, Response } from "express";
import { applicationService } from "./application.service";
import { logger } from "@utils/logger";

/**
 * Application Controller
 * Handles HTTP requests for application operations
 */

export const submitApplication = async (req: Request, res: Response): Promise<void> => {
  try {
    const tenant = (req as any).tenant;
    const applicationData = req.body;

    const result = await applicationService.submitApplication(tenant, applicationData);
    res.status(201).json({ success: true, data: result });
  } catch (error) {
    logger.error("Error submitting application:", error);
    res.status(500).json({ success: false, error: "Failed to submit application" });
  }
};

export const getApplication = async (req: Request, res: Response): Promise<void> => {
  try {
    const tenant = (req as any).tenant;
    const { applicationId } = req.params;

    const application = await applicationService.getApplication(tenant, applicationId);
    res.json({ success: true, data: application });
  } catch (error) {
    logger.error("Error retrieving application:", error);
    res.status(500).json({ success: false, error: "Failed to retrieve application" });
  }
};

export const listApplications = async (req: Request, res: Response): Promise<void> => {
  try {
    const tenant = (req as any).tenant;
    const filters = req.query;

    const applications = await applicationService.listApplications(tenant, filters);
    res.json({ success: true, data: applications, count: applications.length });
  } catch (error) {
    logger.error("Error listing applications:", error);
    res.status(500).json({ success: false, error: "Failed to list applications" });
  }
};

export const updateApplicationStatus = async (req: Request, res: Response): Promise<void> => {
  try {
    const tenant = (req as any).tenant;
    const { applicationId } = req.params;
    const { status } = req.body;

    if (!status) {
      res.status(400).json({ success: false, error: "Status is required" });
      return;
    }

    const result = await applicationService.updateApplicationStatus(tenant, applicationId, status);
    res.json({ success: true, data: result });
  } catch (error) {
    logger.error("Error updating application status:", error);
    res.status(500).json({ success: false, error: "Failed to update application status" });
  }
};
