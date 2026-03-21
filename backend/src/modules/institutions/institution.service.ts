import { prisma } from "@config/database";
import { logger } from "@utils/logger";
import { tenantContextService } from "@modules/shared/services";
import { auditService } from "@modules/audit";
import { createTenantDatabase } from "@utils/tenantDbManager";
import { Request } from "express";

/**
 * Institution Service
 * Handles institution-related business logic
 */
class InstitutionService {
  /**
   * List all institutions
   */
  async listAll() {
    return prisma.institution.findMany({
      orderBy: { created_at: "desc" },
    });
  }

  /**
   * Get institution by ID
   */
  async getById(id: string) {
    return prisma.institution.findUnique({
      where: { id },
      include: { settings: true, domains: true },
    });
  }

  /**
   * Get current institution info (for tenant)
   */
  async getCurrentInfo(tenantId: string) {
    return prisma.institution.findUnique({
      where: { id: tenantId },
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
  }

  /**
   * Get current institution stats (for tenant)
   */
  async getCurrentStats(tenantId: string) {
    const totalUsers = await prisma.platformUser.count({
      where: { institution_id: tenantId },
    });

    const activeUsers = await prisma.platformUser.count({
      where: { institution_id: tenantId, is_active: true },
    });

    return {
      totalUsers,
      activeUsers,
      totalAuditLogs: 0,
    };
  }

  /**
   * Create new institution
   */
  async create(data: any, req: Request) {
    const {
      name,
      abbreviation,
      email,
      phone,
      description,
      country,
      state,
      city,
      address,
      institution_type,
      website_url,
      logo_url,
      color_primary,
      domain_type,
      platform_subdomain,
      custom_domain,
      subscription_status = "active",
      subscription_start_date,
      subscription_end_date,
    } = data;

    // Validation
    if (!name || !email) {
      throw { statusCode: 400, message: "Missing required fields: name, email" };
    }

    if (!domain_type || !["platform", "custom"].includes(domain_type)) {
      throw { statusCode: 400, message: "Invalid domain_type" };
    }

    let subdomain: string;
    if (domain_type === "platform") {
      if (!platform_subdomain) {
        throw { statusCode: 400, message: "platform_subdomain required" };
      }
      subdomain = platform_subdomain.toLowerCase();
    } else {
      if (!custom_domain) {
        throw { statusCode: 400, message: "custom_domain required" };
      }
      subdomain = custom_domain.split(".")[0].toLowerCase();
    }

    // Check uniqueness
    const existing = await prisma.institution.findFirst({
      where: { subdomain, is_active: true },
    });
    if (existing) {
      throw { statusCode: 400, message: "Subdomain already in use" };
    }

    const emailExists = await prisma.institution.findFirst({
      where: { email, is_active: true },
    });
    if (emailExists) {
      throw { statusCode: 400, message: "Email already registered" };
    }

    // Create institution
    const slug = abbreviation || subdomain;
    const dbName = `${subdomain}_db`;

    const institution = await prisma.institution.create({
      data: {
        name: name.toUpperCase(),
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
        subscription_start_date: subscription_start_date ? new Date(subscription_start_date) : null,
        subscription_end_date: subscription_end_date ? new Date(subscription_end_date) : null,
        subscription_status,
        tenant_db_name: dbName,
        is_active: true,
      },
    });

    // Create custom domain if needed
    if (domain_type === "custom" && custom_domain) {
      try {
        await prisma.domain.create({
          data: {
            domain: custom_domain,
            institution_id: institution.id,
            is_verified: false,
          },
        });
      } catch (error) {
        logger.warn(`Failed to create custom domain ${custom_domain}:`, error);
      }
    }

    // Create tenant database
    try {
      await createTenantDatabase(dbName);
    } catch (error) {
      logger.warn(`Failed to create database for institution ${name}:`, error);
    }

    // Create institution settings
    await prisma.institutionSettings.create({
      data: { institution_id: institution.id },
    });

    // Audit log
    const requestDetails = auditService.extractRequestDetails(req);
    await auditService.log({
      action: "create",
      entityType: "institution",
      entityId: institution.id,
      changes: { name, email, subdomain },
      ...requestDetails,
    });

    logger.info(`✓ Institution created: ${name} (${subdomain})`);
    return institution;
  }

  /**
   * Update institution
   */
  async update(id: string, data: any, req: Request) {
    const institution = await prisma.institution.findUnique({
      where: { id },
    });

    if (!institution) {
      throw { statusCode: 404, message: "Institution not found" };
    }

    // Prevent changing subdomain/email
    if (data.subdomain || data.email) {
      throw { statusCode: 400, message: "Cannot update subdomain or email" };
    }

    const updated = await prisma.institution.update({
      where: { id },
      data,
    });

    // Invalidate cache
    await tenantContextService.invalidateCache(institution.subdomain + ".localhost");

    // Audit log
    const requestDetails = auditService.extractRequestDetails(req);
    await auditService.log({
      action: "update",
      entityType: "institution",
      entityId: id,
      changes: data,
      ...requestDetails,
    });

    logger.info(`✓ Institution updated: ${updated.name}`);
    return updated;
  }

  /**
   * Delete institution (soft delete)
   */
  async delete(id: string, req: Request) {
    const institution = await prisma.institution.findUnique({
      where: { id },
    });

    if (!institution) {
      throw { statusCode: 404, message: "Institution not found" };
    }

    const updated = await prisma.institution.update({
      where: { id },
      data: { is_active: false },
    });

    // Audit log
    const requestDetails = auditService.extractRequestDetails(req);
    await auditService.log({
      action: "delete",
      entityType: "institution",
      entityId: id,
      ...requestDetails,
    });

    logger.info(`✓ Institution deleted (soft): ${updated.name}`);
    return updated;
  }
}

export const institutionService = new InstitutionService();
