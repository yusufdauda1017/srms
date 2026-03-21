import { Router, Request, Response } from "express";
import bcrypt from "bcrypt";
import { prisma } from "@config/database";
import { logger } from "@utils/logger";
import { tenantContextService } from "@services/tenantContext";
import { auditService } from "@services/auditService";
import { requireTenant } from "@middleware/tenantDetection";
import { createTenantDatabase, deleteTenantDatabase } from "@utils/tenantDbManager";

export const institutionRoutes = Router();

// List all institutions
institutionRoutes.get("/", async (_req: Request, res: Response): Promise<void> => {
  try {
    const institutions = await prisma.institution.findMany({
      orderBy: { created_at: "desc" },
    });

    res.json({
      success: true,
      data: institutions,
      count: institutions.length,
    });
  } catch (error) {
    logger.error("Error fetching institutions:", error);
    res.status(500).json({
      success: false,
      error: "Failed to fetch institutions",
    });
  }
});

// Get current tenant info (if tenant context exists)
institutionRoutes.get("/current/info", requireTenant, async (req: Request, res: Response): Promise<void> => {
  try {
    if (!req.tenant) {
      res.status(401).json({
        success: false,
        error: "Tenant context required",
      });
      return;
    }

    const institution = await prisma.institution.findUnique({
      where: { id: req.tenant.id },
      include: {
        settings: true,
        platform_users: {
          where: { is_active: true },
          select: {
            id: true,
            email: true,
            first_name: true,
            last_name: true,
            role: true,
          },
        },
      },
    });

    res.json({
      success: true,
      data: institution,
    });
  } catch (error) {
    logger.error("Error fetching current institution:", error);
    res.status(500).json({
      success: false,
      error: "Failed to fetch institution info",
    });
  }
});

// Get dashboard stats for current institution
institutionRoutes.get("/current/stats", requireTenant, async (req: Request, res: Response): Promise<void> => {
  try {
    if (!req.tenant) {
      res.status(401).json({
        success: false,
        error: "Tenant context required",
      });
      return;
    }

    // Count total and active users for this institution
    const totalUsers = await prisma.platformUser.count({
      where: { institution_id: req.tenant.id },
    });

    const activeUsers = await prisma.platformUser.count({
      where: {
        institution_id: req.tenant.id,
        is_active: true,
      },
    });

    res.json({
      success: true,
      data: {
        totalUsers,
        activeUsers,
        totalAuditLogs: 0, // TODO: Add institution_id to AuditLog model
      },
    });
  } catch (error) {
    logger.error("Error fetching institution stats:", error);
    res.status(500).json({
      success: false,
      error: "Failed to fetch institution stats",
    });
  }
});

// Upload logo for institution

// Get institution by ID
institutionRoutes.get("/:id", async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const institution = await prisma.institution.findUnique({
      where: { id },
      include: {
        settings: true,
        domains: true,
      },
    });

    if (!institution) {
      res.status(404).json({
        success: false,
        error: "Institution not found",
      });
      return;
    }

    res.json({
      success: true,
      data: institution,
    });
  } catch (error) {
    logger.error("Error fetching institution:", error);
    res.status(500).json({
      success: false,
      error: "Failed to fetch institution",
    });
  }
});

// Create institution (Super Admin only)
institutionRoutes.post("/", async (req: Request, res: Response): Promise<void> => {
  try {
    const {
      // Basic Info
      name,
      abbreviation,
      email,
      phone,
      description,
      // Location
      country,
      state,
      city,
      address,
      // Institution Details
      institution_type,
      website_url,
      // Branding
      logo_url,
      color_primary,
      // Domain Configuration
      domain_type, // "platform" or "custom"
      platform_subdomain,
      custom_domain,
      // Subscription & Limits
      subscription_tier,
      subscription_status = "active",
      subscription_start_date,
      subscription_end_date,
    } = req.body;

    // ===== VALIDATION =====
    if (!name || !email) {
      res.status(400).json({
        success: false,
        error: "Missing required fields: name, email",
      });
      return;
    }

    // ===== CONVERT NAME TO UPPERCASE =====
    const upperCaseName = name.toUpperCase();

    if (!domain_type || !["platform", "custom"].includes(domain_type)) {
      res.status(400).json({
        success: false,
        error: "Invalid domain_type. Must be 'platform' or 'custom'",
      });
      return;
    }

    // Determine subdomain based on domain_type
    let subdomain: string;
    if (domain_type === "platform") {
      if (!platform_subdomain) {
        res.status(400).json({
          success: false,
          error: "platform_subdomain is required when domain_type is 'platform'",
        });
        return;
      }
      subdomain = platform_subdomain.toLowerCase();
    } else {
      if (!custom_domain) {
        res.status(400).json({
          success: false,
          error: "custom_domain is required when domain_type is 'custom'",
        });
        return;
      }
      // For custom domain, use part of domain as subdomain
      subdomain = custom_domain.split(".")[0].toLowerCase();
    }

    // Check if subdomain already exists (only active institutions)
    const existing = await prisma.institution.findFirst({
      where: {
        subdomain,
        is_active: true,
      },
    });

    if (existing) {
      res.status(400).json({
        success: false,
        error: "Subdomain already in use",
      });
      return;
    }

    // Check if email already exists (only active institutions)
    const emailExists = await prisma.institution.findFirst({
      where: {
        email,
        is_active: true,
      },
    });

    if (emailExists) {
      res.status(400).json({
        success: false,
        error: "Email already registered",
      });
      return;
    }

    // ===== SUBSCRIPTION TIER =====
    // For now, just accept the subscription_tier value without lookup
    // TODO: Implement subscription plans and link them later
    logger.debug(`Subscription tier set to: ${subscription_tier || "not specified"}`);

    // ===== CREATE INSTITUTION =====
    const slug = abbreviation || subdomain;
    const dbName = `${subdomain}_db`;

    const institution = await prisma.institution.create({
      data: {
        name: upperCaseName,
        subdomain,
        slug,
        email,
        description: description || null,
        phone: phone || null,
        country: country || null,
        state: state || null,
        city: city || null,
        address: address || null,
        institution_type: institution_type || null,
        website_url: website_url || null,
        logo_url: logo_url || null,
        color_primary: color_primary || null,
        subscription_id: null,
        subscription_start_date: subscription_start_date
          ? new Date(subscription_start_date)
          : null,
        subscription_end_date: subscription_end_date
          ? new Date(subscription_end_date)
          : null,
        subscription_status,
        tenant_db_name: dbName,
        is_active: true,
      },
    });

    // ===== CREATE CUSTOM DOMAIN IF NEEDED =====
    if (domain_type === "custom" && custom_domain) {
      try {
        await prisma.domain.create({
          data: {
            domain: custom_domain,
            institution_id: institution.id,
            is_verified: false,
          },
        });
        logger.info(`✓ Custom domain created: ${custom_domain}`);
      } catch (error) {
        logger.warn(`Failed to create custom domain ${custom_domain}:`, error);
        // Continue anyway - domain can be added manually later
      }
    }

    // ===== CREATE TENANT DATABASE =====
    const dbCreated = await createTenantDatabase(dbName);

    if (!dbCreated) {
      logger.warn(`Failed to create database for institution ${name}`);
      // Continue anyway - database might exist or be created manually
    }

    // ===== CREATE INSTITUTION SETTINGS =====
    await prisma.institutionSettings.create({
      data: {
        institution_id: institution.id,
      },
    });

    // ===== LOG AUDIT =====
    const requestDetails = auditService.extractRequestDetails(req);
    await auditService.log({
      action: "create",
      entityType: "institution",
      entityId: institution.id,
      changes: {
        name: upperCaseName,
        email,
        subdomain,
        country,
        state,
        city,
        institution_type,
        subscription_tier,
      },
      ...requestDetails,
    });

    logger.info(
      `✓ Institution created: ${upperCaseName} (${subdomain}) with database: ${dbName}`
    );

    res.status(201).json({
      success: true,
      data: institution,
      message: "Institution created successfully",
    });
  } catch (error) {
    logger.error("Error creating institution:", error);
    res.status(500).json({
      success: false,
      error: "Failed to create institution",
      details: process.env.NODE_ENV === "development" ? String(error) : undefined,
    });
  }
});

// Update institution
institutionRoutes.put("/:id", async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const {
      // Prevent these from being changed
      subdomain,
      email,
      // Fields that can be updated
      name,
      description,
      country,
      state,
      city,
      address,
      institution_type,
      website_url,
      phone,
      logo_url,
      color_primary,
      subscription_tier,
      subscription_status,
      subscription_start_date,
      subscription_end_date,
      custom_domain,
      domain_type,
      ...otherData
    } = req.body;

    // Prevent changing subdomain and email
    if (subdomain || email) {
      res.status(400).json({
        success: false,
        error: "Cannot update subdomain or email",
      });
      return;
    }

    // Build update data
    const updateData: Record<string, unknown> = {
      ...otherData,
      ...(name && { name }),
      ...(description !== undefined && { description }),
      ...(country && { country }),
      ...(state && { state }),
      ...(city && { city }),
      ...(address && { address }),
      ...(institution_type && { institution_type }),
      ...(website_url && { website_url }),
      ...(phone && { phone }),
      ...(logo_url !== undefined && { logo_url }),
      ...(color_primary && { color_primary }),
      ...(subscription_status && { subscription_status }),
      ...(subscription_start_date && {
        subscription_start_date: new Date(subscription_start_date),
      }),
      ...(subscription_end_date && {
        subscription_end_date: new Date(subscription_end_date),
      }),
    };

    // Handle subscription tier - just accept the value for now
    // TODO: Implement subscription plans and link them later
    if (subscription_tier) {
      logger.debug(`Subscription tier updated to: ${subscription_tier}`);
      // Don't update subscription_id - keep it null for now
    }

    const institution = await prisma.institution.update({
      where: { id },
      data: updateData,
    });

    // Handle custom domain update
    if (custom_domain && domain_type === "custom") {
      try {
        // Delete old custom domains
        await prisma.domain.deleteMany({
          where: { institution_id: id },
        });

        // Create new custom domain
        await prisma.domain.create({
          data: {
            domain: custom_domain,
            institution_id: id,
            is_verified: false,
          },
        });
        logger.info(`✓ Custom domain updated: ${custom_domain}`);
      } catch (error) {
        logger.warn(`Failed to update custom domain ${custom_domain}:`, error);
        // Continue anyway
      }
    }

    // Invalidate cache on update
    await tenantContextService.invalidateCache(institution.subdomain + ".localhost");

    // Log institution update
    const requestDetails = auditService.extractRequestDetails(req);
    await auditService.log({
      action: "update",
      entityType: "institution",
      entityId: institution.id,
      changes: updateData,
      ...requestDetails,
    });

    logger.info(`✓ Institution updated: ${institution.name}`);

    res.json({
      success: true,
      data: institution,
      message: "Institution updated successfully",
    });
  } catch (error) {
    logger.error("Error updating institution:", error);
    res.status(500).json({
      success: false,
      error: "Failed to update institution",
      details: process.env.NODE_ENV === "development" ? String(error) : undefined,
    });
  }
});

// Delete institution (soft delete)
institutionRoutes.delete("/:id", async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;

    const institution = await prisma.institution.findUnique({
      where: { id },
    });

    if (!institution) {
      res.status(404).json({
        success: false,
        error: "Institution not found",
      });
      return;
    }

    // Delete institution database
    const dbName = institution.tenant_db_name || `${institution.subdomain.toLowerCase()}_db`;
    await deleteTenantDatabase(dbName);

    // Soft delete from platform
    const updated = await prisma.institution.update({
      where: { id },
      data: { is_active: false },
    });

    // Invalidate cache
    await tenantContextService.invalidateCache(institution.subdomain + ".localhost");

    // Log institution deletion
    const requestDetails = auditService.extractRequestDetails(req);
    await auditService.log({
      action: "delete",
      entityType: "institution",
      entityId: institution.id,
      changes: { is_active: false, deleted_database: dbName },
      ...requestDetails,
    });

    logger.info(`✓ Institution deactivated: ${institution.name} (database deleted: ${dbName})`);

    res.json({
      success: true,
      message: "Institution deactivated and database deleted",
      data: updated,
    });
  } catch (error) {
    logger.error("Error deleting institution:", error);
    res.status(500).json({
      success: false,
      error: "Failed to delete institution",
    });
  }
});

// Delete all institutions (ADMIN ONLY - for cleanup)
institutionRoutes.delete("/delete-all/confirm", async (req: Request, res: Response): Promise<void> => {
  try {
    // Require confirmation header for safety
    const confirmHeader = req.headers["x-confirm-delete-all"];
    if (confirmHeader !== "yes-delete-all-institutions") {
      res.status(400).json({
        success: false,
        error: "Delete confirmation header missing or invalid",
      });
      return;
    }

    // Get all active institutions
    const institutions = await prisma.institution.findMany({
      where: { is_active: true },
    });

    let deletedCount = 0;

    // Delete each institution's database
    for (const institution of institutions) {
      const dbName = institution.tenant_db_name || `${institution.subdomain.toLowerCase()}_db`;
      await deleteTenantDatabase(dbName);

      // Invalidate cache
      await tenantContextService.invalidateCache(institution.subdomain + ".localhost");

      deletedCount++;
    }

    // Soft delete all institutions from platform
    await prisma.institution.updateMany({
      where: { is_active: true },
      data: { is_active: false },
    });

    logger.warn(`⚠️ ALL ${deletedCount} INSTITUTIONS DELETED - databases removed, records soft-deleted`);

    res.json({
      success: true,
      message: `All ${deletedCount} institutions deleted`,
      count: deletedCount,
    });
  } catch (error) {
    logger.error("Error deleting all institutions:", error);
    res.status(500).json({
      success: false,
      error: "Failed to delete institutions",
    });
  }
});

// Create institution admin user
institutionRoutes.post("/:id/admin-users", async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const { email, password, first_name, last_name } = req.body;

    // Validation
    if (!email || !password) {
      res.status(400).json({
        success: false,
        error: "Email and password are required",
      });
      return;
    }

    // Check if institution exists
    const institution = await prisma.institution.findUnique({
      where: { id },
    });

    if (!institution) {
      res.status(404).json({
        success: false,
        error: "Institution not found",
      });
      return;
    }

    // Check if email already exists
    const existingUser = await prisma.platformUser.findUnique({
      where: { email },
    });

    if (existingUser) {
      res.status(400).json({
        success: false,
        error: "Email already registered",
      });
      return;
    }

    // Hash password
    const passwordHash = await bcrypt.hash(password, 10);

    // Create admin user for this institution
    const adminUser = await prisma.platformUser.create({
      data: {
        email,
        password_hash: passwordHash,
        first_name: first_name || null,
        last_name: last_name || null,
        role: "admin",
        institution_id: id,
        is_active: true,
      },
    });

    logger.info(`✓ Admin user created: ${email} for institution ${institution.name}`);

    res.status(201).json({
      success: true,
      data: {
        id: adminUser.id,
        email: adminUser.email,
        first_name: adminUser.first_name,
        last_name: adminUser.last_name,
        role: adminUser.role,
        institution_id: adminUser.institution_id,
      },
      message: "Admin user created successfully",
    });
  } catch (error) {
    logger.error("Error creating admin user:", error);
    res.status(500).json({
      success: false,
      error: "Failed to create admin user",
    });
  }
});

// List institution admin users
institutionRoutes.get("/:id/admin-users", async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;

    // Check if institution exists
    const institution = await prisma.institution.findUnique({
      where: { id },
    });

    if (!institution) {
      res.status(404).json({
        success: false,
        error: "Institution not found",
      });
      return;
    }

    // Get all admin users for this institution
    const adminUsers = await prisma.platformUser.findMany({
      where: {
        institution_id: id,
        role: "admin",
      },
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
      orderBy: { created_at: "desc" },
    });

    res.json({
      success: true,
      data: adminUsers,
      count: adminUsers.length,
    });
  } catch (error) {
    logger.error("Error fetching admin users:", error);
    res.status(500).json({
      success: false,
      error: "Failed to fetch admin users",
    });
  }
});
