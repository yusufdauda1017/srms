import { Router } from "express";
import * as auditController from "./audit.controller";

export const auditRoutes = Router();

/**
 * GET /api/audit/logs
 * Get recent audit logs with filters
 */
auditRoutes.get("/logs", auditController.getAuditLogs);

/**
 * GET /api/audit/history/:entityType/:entityId
 * Get audit history for specific entity
 */
auditRoutes.get("/history/:entityType/:entityId", auditController.getEntityAuditHistory);

/**
 * GET /api/audit/search
 * Search audit logs by query
 */
auditRoutes.get("/search", auditController.searchAuditLogs);
