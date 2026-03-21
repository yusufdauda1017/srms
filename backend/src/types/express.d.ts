import { Request } from "express";
import { TenantContext } from "@services/tenantContext";

/**
 * Extend Express Request to include tenant context
 */
declare global {
  namespace Express {
    interface Request {
      tenant?: TenantContext;
      userId?: string;
      userRole?: string;
    }
  }
}

export interface AuthenticatedRequest extends Request {
  tenant: TenantContext;
  userId: string;
  userRole: string;
}
