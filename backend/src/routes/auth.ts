import { Router, Request, Response } from "express";
import bcrypt from "bcrypt";
import { prisma } from "@config/database";
import { logger } from "@utils/logger";
import { generateToken, verifyToken, JwtPayload } from "@utils/jwt";

export const authRoutes = Router();

/**
 * POST /api/auth/login
 * Handles both platform login (Super Admin) and institution login (Institution Admin)
 */
authRoutes.post("/login", async (req: Request, res: Response): Promise<void> => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      res.status(400).json({
        success: false,
        error: "Email and password required",
      });
      return;
    }

    // Normalize email to lowercase for case-insensitive matching
    const normalizedEmail = email.toLowerCase().trim();

    // Check if this is a tenant-specific request (via tenant context or subdomain)
    const tenantContext = (req as any).tenant;
    
    if (tenantContext) {
      // INSTITUTION LOGIN - Check admin users in the specific institution
      logger.debug(`[Auth] Institution login attempt - Institution: ${tenantContext.name}, Email: ${normalizedEmail}`);
      
      const adminUser = await prisma.institutionAdmin.findFirst({
        where: {
          email: {
            equals: normalizedEmail,
            mode: "insensitive", // Case-insensitive search
          },
          institution_id: tenantContext.id,
        },
        include: {
          institution: {
            select: {
              id: true,
              name: true,
              subdomain: true,
            },
          },
        },
      });

      if (!adminUser) {
        logger.warn(`[Auth] Login attempt for non-existent admin user: ${normalizedEmail} in ${tenantContext.name}`);
        res.status(401).json({
          success: false,
          error: "Invalid credentials",
        });
        return;
      }

      // Check password
      const passwordMatch = await bcrypt.compare(password, adminUser.password_hash);
      if (!passwordMatch) {
        logger.warn(`[Auth] Failed password match for admin user: ${normalizedEmail} in ${tenantContext.name}`);
        res.status(401).json({
          success: false,
          error: "Invalid credentials",
        });
        return;
      }

      // Check if user is active
      if (!adminUser.is_active) {
        logger.warn(`[Auth] Inactive admin user attempted login: ${normalizedEmail}`);
        res.status(403).json({
          success: false,
          error: "User account is disabled",
        });
        return;
      }

      // Update last login timestamp in platform DB
      await prisma.institutionAdmin.update({
        where: { id: adminUser.id },
        data: { updated_at: new Date() },
      });

      // Generate JWT token for institution admin
      const tokenPayload: JwtPayload = {
        userId: adminUser.id,
        email: adminUser.email,
        role: adminUser.role,
        institutionId: adminUser.institution?.id,
        institutionName: adminUser.institution?.name,
      };

      const token = generateToken(tokenPayload);

      logger.info(`[Auth] ✅ Institution admin login successful: ${email} (${tenantContext.name})`);

      res.json({
        success: true,
        data: {
          id: adminUser.id,
          email: adminUser.email,
          firstName: adminUser.first_name,
          lastName: adminUser.last_name,
          role: adminUser.role,
          institution: {
            id: adminUser.institution?.id,
            name: adminUser.institution?.name,
            subdomain: adminUser.institution?.subdomain,
          },
        },
        token,
      });
      return;
    }

    // PLATFORM LOGIN - Check super admin users
    logger.debug(`[Auth] Platform login attempt - Email: ${normalizedEmail}`);

    const platformUser = await prisma.platformUser.findFirst({
      where: {
        email: {
          equals: normalizedEmail,
          mode: "insensitive", // Case-insensitive search
        },
      },
      include: {
        institution: {
          select: {
            id: true,
            name: true,
            subdomain: true,
          },
        },
      },
    });

    if (!platformUser) {
      logger.warn(`[Auth] Login attempt for non-existent platform user: ${normalizedEmail}`);
      res.status(401).json({
        success: false,
        error: "Invalid credentials",
      });
      return;
    }

    // Verify it's a superadmin
    if (platformUser.role !== "superadmin") {
      logger.warn(`[Auth] Non-superadmin user ${normalizedEmail} attempted platform login. Role: ${platformUser.role}`);
      res.status(403).json({
        success: false,
        error: "Only superadmins can login to admin portal",
      });
      return;
    }

    // Check password
    const passwordMatch = await bcrypt.compare(password, platformUser.password_hash);
    if (!passwordMatch) {
      logger.warn(`[Auth] Failed password match for platform user: ${normalizedEmail}`);
      res.status(401).json({
        success: false,
        error: "Invalid credentials",
      });
      return;
    }

    // Check if user is active
    if (!platformUser.is_active) {
      logger.warn(`[Auth] Inactive platform user attempted login: ${normalizedEmail}`);
      res.status(403).json({
        success: false,
        error: "User account is disabled",
      });
      return;
    }

    // Update last login
    await prisma.platformUser.update({
      where: { id: platformUser.id },
      data: { last_login: new Date() },
    });

    // Generate JWT token for superadmin
    const tokenPayload: JwtPayload = {
      userId: platformUser.id,
      email: platformUser.email,
      role: platformUser.role,
      institutionId: platformUser.institution?.id,
      institutionName: platformUser.institution?.name,
    };

    const token = generateToken(tokenPayload);

    logger.info(`[Auth] ✅ Super admin login successful: ${email}`);

    res.json({
      success: true,
      data: {
        id: platformUser.id,
        email: platformUser.email,
        firstName: platformUser.first_name,
        lastName: platformUser.last_name,
        role: platformUser.role,
        institution: platformUser.institution ? {
          id: platformUser.institution.id,
          name: platformUser.institution.name,
          subdomain: platformUser.institution.subdomain,
        } : null,
      },
      token,
    });
  } catch (error) {
    logger.error("[Auth] Login error:", error);
    res.status(500).json({
      success: false,
      error: "Login failed",
    });
  }
});

/**
/**
 * GET /api/auth/me
 * Get current user info
 */
authRoutes.get("/me", async (req: Request, res: Response): Promise<void> => {
  try {
    // Extract token from Authorization header
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      res.status(401).json({
        success: false,
        error: "Missing or invalid authorization header",
      });
      return;
    }

    const token = authHeader.substring(7); // Remove "Bearer " prefix
    
    // Verify token
    const payload = verifyToken(token);
    
    if (!payload) {
      res.status(401).json({
        success: false,
        error: "Invalid or expired token",
      });
      return;
    }

    // Check if this is an institution admin (has institutionId in token) or platform user
    if (payload.institutionId) {
      // INSTITUTION ADMIN - Look in institutionAdmin table
      const adminUser = await prisma.institutionAdmin.findUnique({
        where: { id: payload.userId },
        include: {
          institution: {
            select: {
              id: true,
              name: true,
              subdomain: true,
              slug: true,
            },
          },
        },
      });

      if (!adminUser) {
        res.status(404).json({
          success: false,
          error: "User not found",
        });
        return;
      }

      if (!adminUser.is_active) {
        res.status(403).json({
          success: false,
          error: "User account is disabled",
        });
        return;
      }

      res.json({
        success: true,
        data: {
          id: adminUser.id,
          email: adminUser.email,
          firstName: adminUser.first_name,
          lastName: adminUser.last_name,
          role: adminUser.role,
          institution: adminUser.institution,
        },
      });
      return;
    }

    // PLATFORM USER - Look in platformUser table
    const user = await prisma.platformUser.findUnique({
      where: { id: payload.userId },
      include: {
        institution: {
          select: {
            id: true,
            name: true,
            subdomain: true,
            slug: true,
          },
        },
      },
    });

    if (!user) {
      res.status(404).json({
        success: false,
        error: "User not found",
      });
      return;
    }

    if (!user.is_active) {
      res.status(403).json({
        success: false,
        error: "User account is disabled",
      });
      return;
    }

    res.json({
      success: true,
      data: {
        id: user.id,
        email: user.email,
        firstName: user.first_name,
        lastName: user.last_name,
        role: user.role,
        institution: user.institution,
      },
    });
  } catch (error) {
    logger.error("Error fetching user info:", error);
    res.status(500).json({
      success: false,
      error: "Failed to fetch user info",
    });
  }
});

/**
 * POST /api/auth/logout
 * Logout (invalidate token)
 */
authRoutes.post("/logout", async (_req: Request, res: Response): Promise<void> => {
  try {
    // TODO: Invalidate JWT token
    res.json({
      success: true,
      message: "Logged out successfully",
    });
  } catch (error) {
    logger.error("Logout error:", error);
    res.status(500).json({
      success: false,
      error: "Logout failed",
    });
  }
});

/**
 * GET /api/auth/platform-users
 * Get all platform users (superadmin, support staff)
 */
authRoutes.get("/platform-users", async (_req: Request, res: Response): Promise<void> => {
  try {
    const users = await prisma.platformUser.findMany({
      orderBy: { created_at: "desc" },
      select: {
        id: true,
        email: true,
        first_name: true,
        last_name: true,
        role: true,
        is_active: true,
        created_at: true,
        last_login: true,
      },
    });

    res.json({
      success: true,
      data: users,
    });
  } catch (error) {
    logger.error("Error fetching platform users:", error);
    res.status(500).json({
      success: false,
      error: "Failed to fetch platform users",
    });
  }
});

/**
 * POST /api/auth/platform-users
 * Create a new platform user
 */
authRoutes.post("/platform-users", async (req: Request, res: Response): Promise<void> => {
  try {
    const { email, password, first_name, last_name, role } = req.body;

    if (!email || !password || !role) {
      res.status(400).json({
        success: false,
        error: "Email, password, and role are required",
      });
      return;
    }

    const normalizedEmail = email.toLowerCase().trim();

    // Check if user already exists
    const existingUser = await prisma.platformUser.findFirst({
      where: {
        email: {
          equals: normalizedEmail,
          mode: "insensitive",
        },
      },
    });

    if (existingUser) {
      res.status(400).json({
        success: false,
        error: "User with this email already exists",
      });
      return;
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create user
    const newUser = await prisma.platformUser.create({
      data: {
        email: normalizedEmail,
        password_hash: hashedPassword,
        first_name: first_name || null,
        last_name: last_name || null,
        role,
        is_active: true,
      },
      select: {
        id: true,
        email: true,
        first_name: true,
        last_name: true,
        role: true,
        is_active: true,
        created_at: true,
      },
    });

    logger.info(`[Auth] Created platform user: ${email} (${role})`);

    res.status(201).json({
      success: true,
      data: newUser,
    });
  } catch (error) {
    logger.error("Error creating platform user:", error);
    res.status(500).json({
      success: false,
      error: "Failed to create platform user",
    });
  }
});

/**
 * PUT /api/auth/platform-users/:id
 * Update a platform user
 */
authRoutes.put("/platform-users/:id", async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const { email, password, first_name, last_name, role, is_active } = req.body;

    const user = await prisma.platformUser.findUnique({
      where: { id },
    });

    if (!user) {
      res.status(404).json({
        success: false,
        error: "User not found",
      });
      return;
    }

    const updateData: any = {};

    if (email) {
      const normalizedEmail = email.toLowerCase().trim();
      // Check if email is already used by another user
      const existingUser = await prisma.platformUser.findFirst({
        where: {
          email: {
            equals: normalizedEmail,
            mode: "insensitive",
          },
          id: { not: id },
        },
      });

      if (existingUser) {
        res.status(400).json({
          success: false,
          error: "Email is already in use",
        });
        return;
      }
      updateData.email = normalizedEmail;
    }

    if (password) {
      updateData.password_hash = await bcrypt.hash(password, 10);
    }

    if (first_name !== undefined) updateData.first_name = first_name || null;
    if (last_name !== undefined) updateData.last_name = last_name || null;
    if (role) updateData.role = role;
    if (is_active !== undefined) updateData.is_active = is_active;

    const updatedUser = await prisma.platformUser.update({
      where: { id },
      data: updateData,
      select: {
        id: true,
        email: true,
        first_name: true,
        last_name: true,
        role: true,
        is_active: true,
        created_at: true,
      },
    });

    logger.info(`[Auth] Updated platform user: ${updatedUser.email}`);

    res.json({
      success: true,
      data: updatedUser,
    });
  } catch (error) {
    logger.error("Error updating platform user:", error);
    res.status(500).json({
      success: false,
      error: "Failed to update platform user",
    });
  }
});

/**
 * DELETE /api/auth/platform-users/:id
 * Delete a platform user
 */
authRoutes.delete("/platform-users/:id", async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;

    const user = await prisma.platformUser.findUnique({
      where: { id },
    });

    if (!user) {
      res.status(404).json({
        success: false,
        error: "User not found",
      });
      return;
    }

    await prisma.platformUser.delete({
      where: { id },
    });

    logger.info(`[Auth] Deleted platform user: ${user.email}`);

    res.json({
      success: true,
      message: "User deleted successfully",
    });
  } catch (error) {
    logger.error("Error deleting platform user:", error);
    res.status(500).json({
      success: false,
      error: "Failed to delete platform user",
    });
  }
});
