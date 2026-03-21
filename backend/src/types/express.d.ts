import { Request } from "express";
import { TenantContext } from "@modules/shared/services/tenantContext.service";

/**
 * Extend Express Request to include tenant context
 */
declare global {
  namespace Express {
    interface Request {
      tenant?: TenantContext;
      portalType?: "admin" | "apply"; // Portal type detection for multi-portal support
      admissionStatus?: {
        isEnabled: boolean;
        isOpen: boolean;
        settings?: any;
      };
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
