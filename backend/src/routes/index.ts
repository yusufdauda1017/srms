import { Express } from "express";
import { tenantContextService } from "@services/tenantContext";
import { institutionRoutes } from "./institution";
import { authRoutes } from "./auth";
import { auditRoutes } from "./audit";
import institutionUsersRoutes from "./institution-users";

export function setupRoutes(app: Express) {
  // Auth routes
  app.use("/api/auth", authRoutes);
  
  // Institution routes
  app.use("/api/institutions", institutionRoutes);

  // Institution Users routes (tenant DB access)
  app.use("/api", institutionUsersRoutes);

  // Audit routes
  app.use("/api/audit", auditRoutes);
  
  // Health/Status
  app.use("/api/status", (req, res) => {
    res.json({
      status: "ok",
      tenant: req.tenant ? {
        id: req.tenant.id,
        name: req.tenant.name,
        subdomain: req.tenant.subdomain,
      } : null,
      cacheStats: tenantContextService.getCacheStats(),
    });
  });

  // 404 handler
  app.use((req, res) => {
    res.status(404).json({
      success: false,
      error: "Route not found",
      path: req.path,
      method: req.method,
    });
  });
}
