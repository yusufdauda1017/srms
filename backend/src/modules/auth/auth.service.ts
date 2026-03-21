import bcrypt from "bcrypt";
import { prisma } from "@config/database";
import { logger } from "@utils/logger";
import { generateToken, verifyToken, JwtPayload } from "@utils/jwt";
import { AuthLoginResponse, AuthUserResponse } from "./auth.interface";

/**
 * Auth Service
 * Handles authentication business logic
 * - User login (platform & institution)
 * - User verification
 * - Token generation
 */
class AuthService {
  /**
   * Handle institution admin login
   */
  async institutionLogin(
    tenantId: string,
    email: string,
    password: string
  ): Promise<AuthLoginResponse> {
    const normalizedEmail = email.toLowerCase().trim();
    
    logger.debug(`[AuthService] Institution login: ${normalizedEmail}`);

    const adminUser = await prisma.institutionAdmin.findFirst({
      where: {
        email: { equals: normalizedEmail, mode: "insensitive" },
        institution_id: tenantId,
      },
      include: {
        institution: { select: { id: true, name: true, subdomain: true } },
      },
    });

    if (!adminUser) {
      throw { statusCode: 401, message: "Invalid credentials" };
    }

    const passwordMatch = await bcrypt.compare(password, adminUser.password_hash);
    if (!passwordMatch) {
      throw { statusCode: 401, message: "Invalid credentials" };
    }

    if (!adminUser.is_active) {
      throw { statusCode: 403, message: "User account is disabled" };
    }

    // Update last login
    await prisma.institutionAdmin.update({
      where: { id: adminUser.id },
      data: { updated_at: new Date() },
    });

    // Generate token
    const tokenPayload: JwtPayload = {
      userId: adminUser.id,
      email: adminUser.email,
      role: adminUser.role,
      institutionId: adminUser.institution?.id,
      institutionName: adminUser.institution?.name,
    };

    const token = generateToken(tokenPayload);
    logger.info(`[AuthService] ✅ Institution admin login: ${email}`);

    return {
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
    };
  }

  /**
   * Handle platform admin login
   */
  async platformLogin(email: string, password: string): Promise<AuthLoginResponse> {
    const normalizedEmail = email.toLowerCase().trim();
    
    logger.debug(`[AuthService] Platform login: ${normalizedEmail}`);

    const platformUser = await prisma.platformUser.findFirst({
      where: { email: { equals: normalizedEmail, mode: "insensitive" } },
      include: { institution: { select: { id: true, name: true, subdomain: true } } },
    });

    if (!platformUser) {
      throw { statusCode: 401, message: "Invalid credentials" };
    }

    if (platformUser.role !== "superadmin") {
      throw { statusCode: 403, message: "Only superadmins can login to admin portal" };
    }

    const passwordMatch = await bcrypt.compare(password, platformUser.password_hash);
    if (!passwordMatch) {
      throw { statusCode: 401, message: "Invalid credentials" };
    }

    if (!platformUser.is_active) {
      throw { statusCode: 403, message: "User account is disabled" };
    }

    // Update last login
    await prisma.platformUser.update({
      where: { id: platformUser.id },
      data: { last_login: new Date() },
    });

    // Generate token
    const tokenPayload: JwtPayload = {
      userId: platformUser.id,
      email: platformUser.email,
      role: platformUser.role,
      institutionId: platformUser.institution?.id,
      institutionName: platformUser.institution?.name,
    };

    const token = generateToken(tokenPayload);
    logger.info(`[AuthService] ✅ Platform admin login: ${email}`);

    return {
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
    };
  }

  /**
   * Get current user by token
   */
  async getCurrentUser(token: string): Promise<AuthUserResponse> {
    const payload = verifyToken(token);
    
    if (!payload) {
      throw { statusCode: 401, message: "Invalid or expired token" };
    }

    // Institution admin
    if (payload.institutionId) {
      const adminUser = await prisma.institutionAdmin.findUnique({
        where: { id: payload.userId },
        include: { institution: { select: { id: true, name: true, subdomain: true, slug: true } } },
      });

      if (!adminUser) {
        throw { statusCode: 404, message: "User not found" };
      }

      if (!adminUser.is_active) {
        throw { statusCode: 403, message: "User account is disabled" };
      }

      return {
        success: true,
        data: {
          id: adminUser.id,
          email: adminUser.email,
          firstName: adminUser.first_name,
          lastName: adminUser.last_name,
          role: adminUser.role,
          institution: adminUser.institution,
        },
      };
    }

    // Platform user
    const user = await prisma.platformUser.findUnique({
      where: { id: payload.userId },
      include: { institution: { select: { id: true, name: true, subdomain: true, slug: true } } },
    });

    if (!user) {
      throw { statusCode: 404, message: "User not found" };
    }

    if (!user.is_active) {
      throw { statusCode: 403, message: "User account is disabled" };
    }

    return {
      success: true,
      data: {
        id: user.id,
        email: user.email,
        firstName: user.first_name,
        lastName: user.last_name,
        role: user.role,
        institution: user.institution,
      },
    };
  }

  /**
   * Get all platform users
   */
  async getPlatformUsers(): Promise<any[]> {
    return prisma.platformUser.findMany({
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
  }
}

export const authService = new AuthService();
