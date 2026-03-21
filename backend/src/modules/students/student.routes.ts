import { Router } from "express";

export const studentRoutes = Router();

// Placeholder routes for Phase 5 implementation
// TODO: Implement complete student management module

studentRoutes.get("/", (_req, res) => {
  res.json({ success: false, error: "Students module not yet implemented" });
});
