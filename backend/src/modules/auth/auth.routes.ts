import { Router } from "express";
import { authController } from "./auth.controller";

export const authRoutes = Router();

// POST /api/auth/login
authRoutes.post("/login", (req, res) => authController.login(req, res));

// GET /api/auth/me
authRoutes.get("/me", (req, res) => authController.getCurrentUser(req, res));

// POST /api/auth/logout
authRoutes.post("/logout", (req, res) => authController.logout(req, res));

// GET /api/auth/platform-users
authRoutes.get("/platform-users", (req, res) => authController.getPlatformUsers(req, res));
