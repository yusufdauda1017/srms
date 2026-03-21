import { Request, Response } from "express";
import { userService } from "./user.service";
import { logger } from "@utils/logger";

export class UserController {
  async getInstitutionUsers(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const users = await userService.getInstitutionUsers(id);
      res.json({ success: true, data: users, count: users.length });
    } catch (error: any) {
      logger.error("[UserController] Get users error:", error);
      res.status(error.statusCode || 500).json({
        success: false,
        error: error.message || "Failed to fetch users",
      });
    }
  }

  async createInstitutionUser(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const user = await userService.createInstitutionUser(id, req.body);
      res.status(201).json({ success: true, data: user, message: "User created" });
    } catch (error: any) {
      logger.error("[UserController] Create user error:", error);
      res.status(error.statusCode || 500).json({
        success: false,
        error: error.message || "Failed to create user",
      });
    }
  }

  async updateInstitutionUser(req: Request, res: Response): Promise<void> {
    try {
      const { id, userId } = req.params;
      const user = await userService.updateInstitutionUser(id, userId, req.body);
      res.json({ success: true, data: user, message: "User updated" });
    } catch (error: any) {
      logger.error("[UserController] Update user error:", error);
      res.status(error.statusCode || 500).json({
        success: false,
        error: error.message || "Failed to update user",
      });
    }
  }

  async deleteInstitutionUser(req: Request, res: Response): Promise<void> {
    try {
      const { id, userId } = req.params;
      const result = await userService.deleteInstitutionUser(id, userId);
      res.json(result);
    } catch (error: any) {
      logger.error("[UserController] Delete user error:", error);
      res.status(error.statusCode || 500).json({
        success: false,
        error: error.message || "Failed to delete user",
      });
    }
  }
}

export const userController = new UserController();
