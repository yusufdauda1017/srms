import { Request, Response } from "express";
import { authService } from "./auth.service";
import { logger } from "@utils/logger";

/**
 * Auth Controller
 * Handles HTTP requests and responses for authentication
 */
export class AuthController {
  /**
   * POST /api/auth/login
   * Handle both platform and institution login
   */
  async login(req: Request, res: Response): Promise<void> {
    try {
      const { email, password } = req.body;

      if (!email || !password) {
        res.status(400).json({
          success: false,
          error: "Email and password required",
        });
        return;
      }

      const tenantContext = (req as any).tenant;

      const result = tenantContext
        ? await authService.institutionLogin(tenantContext.id, email, password)
        : await authService.platformLogin(email, password);

      res.json(result);
    } catch (error: any) {
      logger.error("[AuthController] Login error:", error);
      res.status(error.statusCode || 500).json({
        success: false,
        error: error.message || "Login failed",
      });
    }
  }

  /**
   * GET /api/auth/me
   * Get current user from token
   */
  async getCurrentUser(req: Request, res: Response): Promise<void> {
    try {
      const authHeader = req.headers.authorization;
      if (!authHeader || !authHeader.startsWith("Bearer ")) {
        res.status(401).json({
          success: false,
          error: "Missing or invalid authorization header",
        });
        return;
      }

      const token = authHeader.substring(7);
      const result = await authService.getCurrentUser(token);

      res.json(result);
    } catch (error: any) {
      logger.error("[AuthController] Get user error:", error);
      res.status(error.statusCode || 500).json({
        success: false,
        error: error.message || "Failed to fetch user",
      });
    }
  }

  /**
   * POST /api/auth/logout
   */
  async logout(_req: Request, res: Response): Promise<void> {
    try {
      res.json({
        success: true,
        message: "Logged out successfully",
      });
    } catch (error) {
      logger.error("[AuthController] Logout error:", error);
      res.status(500).json({
        success: false,
        error: "Logout failed",
      });
    }
  }

  /**
   * GET /api/auth/platform-users
   */
  async getPlatformUsers(_req: Request, res: Response): Promise<void> {
    try {
      const users = await authService.getPlatformUsers();
      res.json({
        success: true,
        data: users,
      });
    } catch (error) {
      logger.error("[AuthController] Get platform users error:", error);
      res.status(500).json({
        success: false,
        error: "Failed to fetch platform users",
      });
    }
  }
}

export const authController = new AuthController();
