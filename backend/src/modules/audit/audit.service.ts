import { prisma } from "@config/database";
import { logger } from "@utils/logger";
import { Request } from "express";

export interface AuditLogInput {
  userId?: string;
  action: "create" | "read" | "update" | "delete" | "login" | "logout";
  entityType: "institution" | "user" | "domain" | "settings" | "subscription";
  entityId: string;
  changes?: Record<string, any>;
  ipAddress?: string;
  userAgent?: string;
}

/**
 * Audit Service
 * Logs all institutional operations for compliance & security
 * Business logic for audit operations
 */
class AuditService {
  /**
   * Log an action to the audit log
   */
  async log(input: AuditLogInput): Promise<void> {
    try {
      await prisma.auditLog.create({
        data: {
          user_id: input.userId,
          action: input.action,
          entity_type: input.entityType,
          entity_id: input.entityId,
          changes: input.changes || {},
          ip_address: input.ipAddress,
          user_agent: input.userAgent,
        },
      });

      logger.debug(
        `✓ Audit logged: ${input.action} ${input.entityType} ${input.entityId}`
      );
    } catch (error) {
      logger.error("Failed to log audit entry:", error);
      // Don't throw - audit logging should not break the operation
    }
  }

  /**
   * Extract audit details from request
   */
  extractRequestDetails(req: Request): { ipAddress?: string; userAgent?: string } {
    const ipAddress =
      (req.headers["x-forwarded-for"] as string) ||
      req.socket.remoteAddress ||
      undefined;

    const userAgent = req.headers["user-agent"];

    return {
      ipAddress: ipAddress?.split(",")[0].trim(),
      userAgent: userAgent as string | undefined,
    };
  }

  /**
   * Get audit logs for an institution (in memory - platform level)
   */
  async getAuditLogs(
    filters?: {
      entityType?: string;
      action?: string;
      limit?: number;
      offset?: number;
    }
  ): Promise<any[]> {
    try {
      const logs = await prisma.auditLog.findMany({
        where: {
          ...(filters?.entityType && { entity_type: filters.entityType }),
          ...(filters?.action && { action: filters.action }),
        },
        orderBy: { created_at: "desc" },
        take: filters?.limit || 100,
        skip: filters?.offset || 0,
      });

      return logs;
    } catch (error) {
      logger.error("Failed to fetch audit logs:", error);
      return [];
    }
  }

  /**
   * Search audit logs
   */
  async searchAuditLogs(query: string, limit: number = 50): Promise<any[]> {
    try {
      const logs = await prisma.auditLog.findMany({
        where: {
          OR: [
            { entity_id: { contains: query, mode: "insensitive" } },
            { user_id: { contains: query, mode: "insensitive" } },
          ],
        },
        orderBy: { created_at: "desc" },
        take: limit,
      });

      return logs;
    } catch (error) {
      logger.error("Failed to search audit logs:", error);
      return [];
    }
  }

  /**
   * Get audit logs for specific entity
   */
  async getEntityAuditHistory(
    entityId: string,
    entityType: string
  ): Promise<any[]> {
    try {
      const logs = await prisma.auditLog.findMany({
        where: {
          entity_id: entityId,
          entity_type: entityType,
        },
        orderBy: { created_at: "desc" },
      });

      return logs;
    } catch (error) {
      logger.error(`Failed to get audit history for ${entityType} ${entityId}:`, error);
      return [];
    }
  }
}

export const auditService = new AuditService();
