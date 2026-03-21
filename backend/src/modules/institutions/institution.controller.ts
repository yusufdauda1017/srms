import { Request, Response } from "express";
import { institutionService } from "./institution.service";
import { logger } from "@utils/logger";

export class InstitutionController {
  async list(_req: Request, res: Response): Promise<void> {
    try {
      const institutions = await institutionService.listAll();
      res.json({ success: true, data: institutions, count: institutions.length });
    } catch (error) {
      logger.error("[InstitutionController] List error:", error);
      res.status(500).json({ success: false, error: "Failed to fetch institutions" });
    }
  }

  async getById(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const institution = await institutionService.getById(id);
      if (!institution) {
        res.status(404).json({ success: false, error: "Institution not found" });
        return;
      }
      res.json({ success: true, data: institution });
    } catch (error) {
      logger.error("[InstitutionController] Get error:", error);
      res.status(500).json({ success: false, error: "Failed to fetch institution" });
    }
  }

  async getCurrentInfo(req: Request, res: Response): Promise<void> {
    try {
      if (!req.tenant) {
        res.status(401).json({ success: false, error: "Tenant context required" });
        return;
      }
      const institution = await institutionService.getCurrentInfo(req.tenant.id);
      res.json({ success: true, data: institution });
    } catch (error) {
      logger.error("[InstitutionController] Get current info error:", error);
      res.status(500).json({ success: false, error: "Failed to fetch institution info" });
    }
  }

  async getCurrentStats(req: Request, res: Response): Promise<void> {
    try {
      if (!req.tenant) {
        res.status(401).json({ success: false, error: "Tenant context required" });
        return;
      }
      const stats = await institutionService.getCurrentStats(req.tenant.id);
      res.json({ success: true, data: stats });
    } catch (error) {
      logger.error("[InstitutionController] Get stats error:", error);
      res.status(500).json({ success: false, error: "Failed to fetch stats" });
    }
  }

  async create(req: Request, res: Response): Promise<void> {
    try {
      const institution = await institutionService.create(req.body, req);
      res.status(201).json({ success: true, data: institution, message: "Institution created" });
    } catch (error: any) {
      logger.error("[InstitutionController] Create error:", error);
      res.status(error.statusCode || 500).json({ success: false, error: error.message || "Failed to create" });
    }
  }

  async update(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const institution = await institutionService.update(id, req.body, req);
      res.json({ success: true, data: institution, message: "Institution updated" });
    } catch (error: any) {
      logger.error("[InstitutionController] Update error:", error);
      res.status(error.statusCode || 500).json({ success: false, error: error.message || "Failed to update" });
    }
  }

  async delete(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const institution = await institutionService.delete(id, req);
      res.json({ success: true, data: institution, message: "Institution deleted" });
    } catch (error: any) {
      logger.error("[InstitutionController] Delete error:", error);
      res.status(error.statusCode || 500).json({ success: false, error: error.message || "Failed to delete" });
    }
  }
}

export const institutionController = new InstitutionController();
