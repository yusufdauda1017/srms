import { Router, Request, Response } from "express";
import { auditService } from "@services/auditService";
import { logger } from "@utils/logger";

export const auditRoutes = Router();

/**
 * Get recent audit logs (platform-level)
 * Superadmin only
 */
auditRoutes.get("/logs", async (req: Request, res: Response): Promise<void> => {
  try {
    // Only superadmin can view all audit logs
    // In production, add proper auth check

    const { limit = "50", offset = "0", entity_type, action } = req.query;

    const logs = await auditService.getAuditLogs({
      entityType: entity_type as string | undefined,
      action: action as string | undefined,
      limit: parseInt(limit as string),
      offset: parseInt(offset as string),
    });

    res.json({
      success: true,
      data: logs,
      count: logs.length,
    });
  } catch (error) {
    logger.error("Error fetching audit logs:", error);
    res.status(500).json({
      success: false,
      error: "Failed to fetch audit logs",
    });
  }
});

/**
 * Get audit history for specific entity
 */
auditRoutes.get("/history/:entityType/:entityId", async (req: Request, res: Response): Promise<void> => {
  try {
    const { entityType, entityId } = req.params;

    const validEntityTypes = ["institution", "user", "domain", "settings", "subscription"];
    if (!validEntityTypes.includes(entityType)) {
      res.status(400).json({
        success: false,
        error: "Invalid entity type",
      });
      return;
    }

    const history = await auditService.getEntityAuditHistory(entityId, entityType);

    res.json({
      success: true,
      data: history,
      count: history.length,
    });
  } catch (error) {
    logger.error("Error fetching entity history:", error);
    res.status(500).json({
      success: false,
      error: "Failed to fetch entity history",
    });
  }
});

/**
 * Search audit logs
 */
auditRoutes.get("/search", async (req: Request, res: Response): Promise<void> => {
  try {
    const { q, limit = "50" } = req.query;

    if (!q || typeof q !== "string") {
      res.status(400).json({
        success: false,
        error: "Query parameter 'q' is required",
      });
      return;
    }

    const results = await auditService.searchAuditLogs(q, parseInt(limit as string));

    res.json({
      success: true,
      data: results,
      count: results.length,
      query: q,
    });
  } catch (error) {
    logger.error("Error searching audit logs:", error);
    res.status(500).json({
      success: false,
      error: "Failed to search audit logs",
    });
  }
});
