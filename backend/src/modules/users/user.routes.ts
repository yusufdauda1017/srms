import { Router } from "express";
import { userController } from "./user.controller";

export const userRoutes = Router();

// GET /api/institutions/:id/users
userRoutes.get("/institutions/:id/users", (req, res) =>
  userController.getInstitutionUsers(req, res)
);

// POST /api/institutions/:id/users
userRoutes.post("/institutions/:id/users", (req, res) =>
  userController.createInstitutionUser(req, res)
);

// PUT /api/institutions/:id/users/:userId
userRoutes.put("/institutions/:id/users/:userId", (req, res) =>
  userController.updateInstitutionUser(req, res)
);

// DELETE /api/institutions/:id/users/:userId
userRoutes.delete("/institutions/:id/users/:userId", (req, res) =>
  userController.deleteInstitutionUser(req, res)
);
