import { Express } from "express";
import { authRoutes } from "@modules/auth";
import { institutionRoutes } from "@modules/institutions";
import { userRoutes } from "@modules/users";
import { auditRoutes } from "@modules/audit";
import { studentRoutes } from "@modules/students";
import { admissionRoutes } from "@modules/admissions";

/**
 * Central Routes Aggregator
 * Imports all module routes and registers them with the Express app
 * 
 * Modular structure:
 * - auth/ → /api/auth/*
 * - institutions/ → /api/institutions/*
 * - users/ → /api/institutions/:id/users/*
 * - audit/ → /api/audit/*
 * - students/ → /api/students/* (Phase 5)
 * - admissions/ → /api/admissions/* (Future)
 */
export function setupRoutes(app: Express) {
  // Module routes
  app.use("/api/auth", authRoutes);
  app.use("/api/institutions", institutionRoutes);
  app.use("/api", userRoutes); // Uses /api/institutions/:id/users/* paths
  app.use("/api/audit", auditRoutes);
  app.use("/api/students", studentRoutes);
  app.use("/api/admissions", admissionRoutes);

  // Health/Status endpoint
  app.get("/api/status", (req, res) => {
    res.json({
      status: "ok",
      tenant: req.tenant ? {
        id: req.tenant.id,
        name: req.tenant.name,
        subdomain: req.tenant.subdomain,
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
    });
  });
}
