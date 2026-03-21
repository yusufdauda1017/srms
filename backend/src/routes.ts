import { Express } from "express";
import { authRoutes } from "@modules/auth";
import { institutionRoutes } from "@modules/institutions";
import { userRoutes } from "@modules/users";
import { auditRoutes } from "@modules/audit";
import { studentRoutes } from "@modules/students";
import { admissionRoutes } from "@modules/admissions";
import { applyPortalOnly } from "@modules/shared/middleware";

/**
 * Central Routes Aggregator
 * Imports all module routes and registers them with the Express app
 * 
 * Portal-aware routing:
 * - Admin Portal routes: auth, institutions, users, audit, students
 * - Apply Portal routes: admissions (gated by applyPortalOnly middleware)
 * 
 * Modular structure:
 * - auth/ → /api/auth/* (admin portal only)
 * - institutions/ → /api/institutions/* (admin portal only)
 * - users/ → /api/institutions/:id/users/* (admin portal only)
 * - audit/ → /api/audit/* (admin portal only)
 * - students/ → /api/students/* (admin portal only)
 * - admissions/ → /api/admissions/* (apply portal only)
 */
export function setupRoutes(app: Express) {
  // Admin Portal Routes
  // These routes are primarily for the admin portal
  app.use("/api/auth", authRoutes);
  app.use("/api/institutions", institutionRoutes);
  app.use("/api", userRoutes); // Uses /api/institutions/:id/users/* paths
  app.use("/api/audit", auditRoutes);
  app.use("/api/students", studentRoutes);

  // Apply Portal Routes
  // These routes are restricted to the apply portal
  // applyPortalOnly middleware ensures only apply portal can access
  app.use("/api/admissions", applyPortalOnly, admissionRoutes);

  // Status endpoint (available on both portals)
  app.get("/api/status", (req, res) => {
    res.json({
      status: "ok",
      portal: req.portalType || "admin",
      tenant: req.tenant ? {
        id: req.tenant.id,
        name: req.tenant.name,
        subdomain: req.tenant.subdomain,
        hasAdmissionModule: req.tenant?.has_admission_module || false,
      } : null,
    });
  });

  // 404 handler
  app.use((req, res) => {
    res.status(404).json({
      success: false,
      error: "Route not found",
      path: req.path,
      method: req.method,
      portal: req.portalType || "admin",
    });
  });
}
