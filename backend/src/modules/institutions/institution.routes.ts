import { Router } from "express";
import { institutionController } from "./institution.controller";
import { requireTenant } from "@modules/shared/middleware";

export const institutionRoutes = Router();

// List all institutions
institutionRoutes.get("/", (req, res) => institutionController.list(req, res));

// Get institution by ID
institutionRoutes.get("/:id", (req, res) => institutionController.getById(req, res));

// Get current tenant info
institutionRoutes.get("/current/info", requireTenant, (req, res) =>
  institutionController.getCurrentInfo(req, res)
);

// Get current tenant stats
institutionRoutes.get("/current/stats", requireTenant, (req, res) =>
  institutionController.getCurrentStats(req, res)
);

// Create institution
institutionRoutes.post("/", (req, res) => institutionController.create(req, res));

// Update institution
institutionRoutes.put("/:id", (req, res) => institutionController.update(req, res));

// Delete institution
institutionRoutes.delete("/:id", (req, res) => institutionController.delete(req, res));
