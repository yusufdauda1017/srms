import { prisma } from "@config/database";
import { connectionPoolManager } from "@modules/shared/services";
import { TenantContext } from "@modules/shared/services/tenantContext.service";
import { logger } from "@utils/logger";
import bcrypt from "bcrypt";
import { v4 as uuidv4 } from "uuid";


/**
 * User Service
 * Manages institution users across platform and tenant databases
 */
class UserService {
  /**
   * Get all users for an institution (from tenant DB)
   */
  async getInstitutionUsers(institutionId: string) {
    try {
      const institution = await prisma.institution.findUnique({
        where: { id: institutionId },
        select: {
          tenant_db_host: true,
          tenant_db_port: true,
          tenant_db_name: true,
          tenant_db_user: true,
          tenant_db_password: true,
        },
      });

      if (!institution) {
        throw { statusCode: 404, message: "Institution not found" };
      }

      const tenantContext: TenantContext = {
        id: institutionId,
        subdomain: "",
        name: "",
        slug: "",
        db_host: institution.tenant_db_host,
        db_port: institution.tenant_db_port,
        db_name: institution.tenant_db_name,
        db_user: institution.tenant_db_user,
        db_password: institution.tenant_db_password,
        is_active: true,
        created_at: new Date(),
      };

      const users = await connectionPoolManager.query<any>(
        tenantContext,
        `SELECT id, email, first_name, last_name, role, is_active, created_at 
         FROM users ORDER BY created_at DESC`
      );

      return users.map((u) => ({ ...u, institution_id: institutionId }));
    } catch (error: any) {
      logger.error(`Failed to get users for institution ${institutionId}:`, error);
      throw error;
    }
  }

  /**
   * Create user in both tenant and platform databases
   */
  async createInstitutionUser(institutionId: string, userData: any) {
    const { email, password, first_name, last_name, role } = userData;

    if (!email || !password) {
      throw { statusCode: 400, message: "Email and password required" };
    }

    try {
      // Get tenant DB config
      const institution = await prisma.institution.findUnique({
        where: { id: institutionId },
      });

      if (!institution) {
        throw { statusCode: 404, message: "Institution not found" };
      }

      const tenantContext: TenantContext = {
        id: institutionId,
        subdomain: institution.subdomain,
        name: institution.name,
        slug: institution.slug,
        db_host: institution.tenant_db_host,
        db_port: institution.tenant_db_port,
        db_name: institution.tenant_db_name,
        db_user: institution.tenant_db_user,
        db_password: institution.tenant_db_password,
        is_active: institution.is_active,
        created_at: institution.created_at,
      };

      // Hash password
      const password_hash = await bcrypt.hash(password, 10);
      const userId = uuidv4();

      // Create in tenant DB
      await connectionPoolManager.query(
        tenantContext,
        `INSERT INTO users (id, email, password_hash, first_name, last_name, role, is_active, created_at, updated_at)
         VALUES ($1, $2, $3, $4, $5, $6, $7, NOW(), NOW())`,
        [userId, email, password_hash, first_name || null, last_name || null, role || "staff", true]
      );

      // Create in platform DB if admin
      if (role === "admin") {
        try {
          await (prisma as any).institutionAdmin.create({
            data: {
              institution_id: institutionId,
              email,
              password_hash,
              first_name: first_name || null,
              last_name: last_name || null,
              role: role || "staff",
              is_active: true,
            },
          });
        } catch (error) {
          logger.warn(`Failed to sync admin to platform DB:`, error);
        }
      }

      logger.info(`✓ User created: ${email} in institution ${institutionId}`);
      return { id: userId, email, first_name, last_name, role, is_active: true, institution_id: institutionId };
    } catch (error: any) {
      logger.error(`Failed to create user in institution ${institutionId}:`, error);
      throw error;
    }
  }

  /**
   * Update institution user
   */
  async updateInstitutionUser(institutionId: string, userId: string, updatedData: any) {
    try {
      const institution = await prisma.institution.findUnique({
        where: { id: institutionId },
      });

      if (!institution) {
        throw { statusCode: 404, message: "Institution not found" };
      }

      const tenantContext: TenantContext = {
        id: institutionId,
        subdomain: institution.subdomain,
        name: institution.name,
        slug: institution.slug,
        db_host: institution.tenant_db_host,
        db_port: institution.tenant_db_port,
        db_name: institution.tenant_db_name,
        db_user: institution.tenant_db_user,
        db_password: institution.tenant_db_password,
        is_active: institution.is_active,
        created_at: institution.created_at,
      };

      // Build update query dynamically
      const updates: string[] = [];
      const values: any[] = [];
      let paramCount = 1;

      if (updatedData.first_name !== undefined) {
        updates.push(`first_name = $${paramCount++}`);
        values.push(updatedData.first_name || null);
      }
      if (updatedData.last_name !== undefined) {
        updates.push(`last_name = $${paramCount++}`);
        values.push(updatedData.last_name || null);
      }
      if (updatedData.role) {
        updates.push(`role = $${paramCount++}`);
        values.push(updatedData.role);
      }
      if (updatedData.is_active !== undefined) {
        updates.push(`is_active = $${paramCount++}`);
        values.push(updatedData.is_active);
      }
      if (updatedData.password) {
        const password_hash = await bcrypt.hash(updatedData.password, 10);
        updates.push(`password_hash = $${paramCount++}`);
        values.push(password_hash);
      }

      updates.push(`updated_at = NOW()`);
      values.push(userId);

      if (updates.length === 1) {
        throw { statusCode: 400, message: "No changes provided" };
      }

      // Update in tenant DB
      await connectionPoolManager.query(
        tenantContext,
        `UPDATE users SET ${updates.join(", ")} WHERE id = $${paramCount}`,
        values
      );

      logger.info(`✓ User updated: ${userId}`);
      return { id: userId, ...updatedData, institution_id: institutionId };
    } catch (error: any) {
      logger.error(`Failed to update user ${userId}:`, error);
      throw error;
    }
  }

  /**
   * Delete institution user
   */
  async deleteInstitutionUser(institutionId: string, userId: string) {
    try {
      const institution = await prisma.institution.findUnique({
        where: { id: institutionId },
      });

      if (!institution) {
        throw { statusCode: 404, message: "Institution not found" };
      }

      const tenantContext: TenantContext = {
        id: institutionId,
        subdomain: institution.subdomain,
        name: institution.name,
        slug: institution.slug,
        db_host: institution.tenant_db_host,
        db_port: institution.tenant_db_port,
        db_name: institution.tenant_db_name,
        db_user: institution.tenant_db_user,
        db_password: institution.tenant_db_password,
        is_active: institution.is_active,
        created_at: institution.created_at,
      };

      // Delete from tenant DB
      await connectionPoolManager.query(
        tenantContext,
        `DELETE FROM users WHERE id = $1`,
        [userId]
      );

      logger.info(`✓ User deleted: ${userId}`);
      return { success: true, message: "User deleted" };
    } catch (error: any) {
      logger.error(`Failed to delete user ${userId}:`, error);
      throw error;
    }
  }
}

export const userService = new UserService();
