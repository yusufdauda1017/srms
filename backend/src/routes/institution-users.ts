import express, { Request, Response } from "express";
import bcrypt from "bcrypt";
import { PrismaClient } from "@prisma/client";
import { Pool } from "pg";
import { v4 as uuidv4 } from "uuid";

const router = express.Router();
const platformDb = new PrismaClient(); // Platform DB (always connected)

// ========================
// Helper: Get Tenant DB Connection
// ========================
const getTenantDb = async (institutionId: string) => {
  try {
    console.log(`[getTenantDb] Fetching institution details for ID: ${institutionId}`);
    const institution = await platformDb.institution.findUnique({
      where: { id: institutionId },
      select: {
        id: true,
        tenant_db_host: true,
        tenant_db_port: true,
        tenant_db_name: true,
        tenant_db_user: true,
        tenant_db_password: true,
      },
    });

    if (!institution) {
      throw new Error("Institution not found");
    }

    console.log(`[getTenantDb] Institution config - host: ${institution.tenant_db_host}, db: ${institution.tenant_db_name}`);

    // Map "postgres" (Docker) to "localhost" (local development)
    let host = institution.tenant_db_host || "localhost";
    if (host === "postgres") {
      console.log(`[getTenantDb] Mapping Docker host 'postgres' to 'localhost'`);
      host = "localhost";
    }

    console.log(`[getTenantDb] Final connection: ${host}:${institution.tenant_db_port} / ${institution.tenant_db_name}`);

    // Create a connection pool for the tenant database
    const tenantDb = new Pool({
      host: host,
      port: institution.tenant_db_port || 5432,
      database: institution.tenant_db_name,
      user: institution.tenant_db_user || "postgres",
      password: institution.tenant_db_password || "postgres",
      connectionTimeoutMillis: 10000, // 10 second timeout
    });

    // Add error handler
    tenantDb.on("error", (err) => {
      console.error(`[getTenantDb] Pool error for ${institution.tenant_db_name}:`, err);
    });

    console.log(`[getTenantDb] Pool created successfully`);
    return { tenantDb, institution };
  } catch (error) {
    console.error(`[getTenantDb] Error:`, error);
    throw new Error(`Failed to connect to tenant database: ${error}`);
  }
};

// ========================
// GET: Fetch all users in an institution
// ========================
router.get("/institutions/:id/users", async (req: Request, res: Response) => {
  console.log(`\n[GET /institutions/:id/users] 🔵 ROUTE HANDLER CALLED`);
  const { id: institutionId } = req.params;
  console.log(`[GET /institutions/:id/users] Institution ID: ${institutionId}`);

  let tenantDb: Pool | null = null;
  
  try {
    console.log(`[GET /institutions/:id/users] Getting tenant DB...`);
    const result = await getTenantDb(institutionId);
    tenantDb = result.tenantDb;
    console.log(`[GET /institutions/:id/users] ✓ Tenant DB connected`);

    console.log(`[GET /institutions/:id/users] Querying users for institution: ${institutionId}`);

    // Fetch users from TENANT database using raw SQL
    const queryResult = await tenantDb.query(
      `SELECT id, email, first_name, last_name, role, is_active, created_at 
       FROM users 
       ORDER BY created_at DESC`
    );

    console.log(`[GET /institutions/:id/users] ✓ Query returned ${queryResult.rows.length} users`);
    console.log(`[GET /institutions/:id/users] Data:`, JSON.stringify(queryResult.rows, null, 2));

    return res.json({
      success: true,
      data: queryResult.rows.map((u) => ({
        ...u,
        institution_id: institutionId,
      })),
      count: queryResult.rows.length
    });
  } catch (err: any) {
    console.error("Error fetching institution users:", err);
    return res.status(500).json({
      success: false,
      message: err.message || "Failed to fetch users",
    });
  } finally {
    if (tenantDb) {
      await tenantDb.end().catch(() => {}); // Ignore close errors
    }
  }
});

// ========================
// POST: Create a new user in institution
// ========================
router.post("/institutions/:id/users", async (req: Request, res: Response) => {
  const { id: institutionId } = req.params;
  const { email, password, first_name, last_name, role } = req.body;

  // Validate input
  if (!email || !password) {
    return res.status(400).json({
      success: false,
      message: "Email and password are required",
    });
  }

  let tenantDb: Pool | null = null;

  try {
    const result = await getTenantDb(institutionId);
    tenantDb = result.tenantDb;

    console.log(`[POST /institutions/:id/users] Creating user: ${email}`);

    // Check if user already exists
    const existingUser = await tenantDb.query(
      "SELECT id FROM users WHERE email = $1",
      [email]
    );

    if (existingUser.rows.length > 0) {
      return res.status(409).json({
        success: false,
        message: "User with this email already exists",
      });
    }

    // Hash password
    const password_hash = await bcrypt.hash(password, 10);
    const userId = uuidv4();

    console.log(`[POST /institutions/:id/users] Inserting user into tenant DB: ${institutionId}`);

    // Create user in TENANT database
    const result_insert = await tenantDb.query(
      `INSERT INTO users (id, email, password_hash, first_name, last_name, role, is_active, created_at, updated_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7, NOW(), NOW())
       RETURNING id, email, first_name, last_name, role, is_active, created_at`,
      [userId, email, password_hash, first_name || null, last_name || null, role || "staff", true]
    );

    const newUser = result_insert.rows[0];
    console.log(`[POST /institutions/:id/users] ✓ User created in tenant DB: ${newUser.id}`);

    // Also create reference in PLATFORM database (for global admin queries)
    if (role === "admin") {
      try {
        console.log(`[POST /institutions/:id/users] Syncing admin to platform DB`);
        // @ts-ignore - institutionAdmin exists at runtime despite TypeScript definition issue
        await platformDb.institutionAdmin.create({
          data: {
            institution_id: institutionId,
            email,
            password_hash,
            first_name: first_name || null,
            last_name: last_name || null,
            role: role || "staff",
            is_active: true,
            tenant_db_name: null,
          },
        });
        console.log(`[POST /institutions/:id/users] ✓ Admin synced to platform DB`);
      } catch (error) {
        console.warn("[POST /institutions/:id/users] ⚠ Failed to sync admin to platform DB:", error);
        // Don't fail the whole operation if platform sync fails
      }
    }

    return res.json({
      success: true,
      message: "User created successfully",
      data: {
        ...newUser,
        institution_id: institutionId,
      },
    });
  } catch (err: any) {
    console.error("[POST /institutions/:id/users] ❌ Error:", err.message);
    return res.status(500).json({
      success: false,
      message: err.message || "Failed to create user",
    });
  } finally {
    if (tenantDb) {
      try {
        await tenantDb.end();
        console.log(`[POST /institutions/:id/users] ✓ Pool closed`);
      } catch (e) {
        console.error("[POST /institutions/:id/users] Error closing pool:", e);
      }
    }
  }
});

// ========================
// PUT: Update a user in institution
// ========================
router.put(
  "/institutions/:id/users/:userId",
  async (req: Request, res: Response) => {
    const { id: institutionId, userId } = req.params;
    const { email, password, first_name, last_name, role, is_active } =
      req.body;

    try {
      const { tenantDb } = await getTenantDb(institutionId);

      try {
        // Check if user exists
        const userRes = await tenantDb.query(
          "SELECT * FROM users WHERE id = $1",
          [userId]
        );

        if (userRes.rows.length === 0) {
      return res.status(404).json({
            success: false,
            message: "User not found",
          });
        }

        const currentUser = userRes.rows[0];

        // Check for email uniqueness (excluding current user)
        if (email && email !== currentUser.email) {
          const emailRes = await tenantDb.query(
            "SELECT id FROM users WHERE email = $1 AND id != $2",
            [email, userId]
          );
          if (emailRes.rows.length > 0) {
        return res.status(409).json({
              success: false,
              message: "Email already in use",
            });
          }
        }

        // Build update query
        const updates: string[] = [];
        const values: any[] = [];
        let paramCount = 1;

        if (email) {
          updates.push(`email = $${paramCount}`);
          values.push(email);
          paramCount++;
        }
        if (first_name !== undefined) {
          updates.push(`first_name = $${paramCount}`);
          values.push(first_name || null);
          paramCount++;
        }
        if (last_name !== undefined) {
          updates.push(`last_name = $${paramCount}`);
          values.push(last_name || null);
          paramCount++;
        }
        if (role) {
          updates.push(`role = $${paramCount}`);
          values.push(role);
          paramCount++;
        }
        if (is_active !== undefined) {
          updates.push(`is_active = $${paramCount}`);
          values.push(is_active);
          paramCount++;
        }
        if (password) {
          const password_hash = await bcrypt.hash(password, 10);
          updates.push(`password_hash = $${paramCount}`);
          values.push(password_hash);
          paramCount++;
        }

        updates.push(`updated_at = NOW()`);

        if (updates.length === 1) {
          // Only updated_at changed
      return res.json({
            success: true,
            message: "No changes made",
            data: { ...currentUser, institution_id: institutionId },
          });
        }

        values.push(userId);

        // Update user in TENANT DB
        const result = await tenantDb.query(
          `UPDATE users SET ${updates.join(", ")} WHERE id = $${paramCount}
           RETURNING id, email, first_name, last_name, role, is_active, created_at, updated_at`,
          values
        );

        const updatedUser = result.rows[0];

        // Update in platform DB if admin
        if (role === "admin" || is_active !== undefined) {
          const updateAdminData: any = {};
          if (email) updateAdminData.email = email;
          if (first_name !== undefined) updateAdminData.first_name = first_name;
          if (last_name !== undefined) updateAdminData.last_name = last_name;
          if (role) updateAdminData.role = role;
          if (is_active !== undefined) updateAdminData.is_active = is_active;

          try {
            // @ts-ignore - institutionAdmin exists at runtime despite TypeScript definition issue
            await platformDb.institutionAdmin.updateMany({
              where: {
                institution_id: institutionId,
                email: currentUser.email,
              },
              data: updateAdminData,
            });
          } catch (error) {
            console.warn("Failed to update admin in platform DB:", error);
          }
        }

    return res.json({
          success: true,
          message: "User updated successfully",
          data: { ...updatedUser, institution_id: institutionId },
        });
      } catch (error) {
    throw error;
      }
    } catch (err: any) {
      console.error("Error updating user:", err);
      return res.status(500).json({
        success: false,
        message: err.message || "Failed to update user",
      });
    }
  }
);

// ========================
// DELETE: Delete a user from institution
// ========================
router.delete(
  "/institutions/:id/users/:userId",
  async (req: Request, res: Response) => {
    const { id: institutionId, userId } = req.params;

    try {
      const { tenantDb } = await getTenantDb(institutionId);

      try {
        // Get user info before deletion
        const userRes = await tenantDb.query(
          "SELECT id, email, role FROM users WHERE id = $1",
          [userId]
        );

        if (userRes.rows.length === 0) {
      return res.status(404).json({
            success: false,
            message: "User not found",
          });
        }

        const user = userRes.rows[0];

        // Delete user from TENANT DB
        await tenantDb.query("DELETE FROM users WHERE id = $1", [userId]);

        // Delete from platform DB if admin
        if (user.role === "admin") {
          try {
            // @ts-ignore - institutionAdmin exists at runtime despite TypeScript definition issue
            await platformDb.institutionAdmin.deleteMany({
              where: {
                institution_id: institutionId,
                email: user.email,
              },
            });
          } catch (error) {
            console.warn("Failed to delete admin from platform DB:", error);
          }
        }

    return res.json({
          success: true,
          message: "User deleted successfully",
        });
      } catch (error) {
    throw error;
      }
    } catch (err: any) {
      console.error("Error deleting user:", err);
      return res.status(500).json({
        success: false,
        message: err.message || "Failed to delete user",
      });
    }
  }
);

// ========================
// GET: Query all institution admins globally
// ========================
router.get("/auth/institution-admins", async (_req: Request, res: Response) => {
  try {
    // Query PLATFORM database - fast!
    // @ts-ignore - institutionAdmin exists at runtime despite TypeScript definition issue
    const allAdmins = await platformDb.institutionAdmin.findMany({
      include: {
        institution: {
          select: {
            id: true,
            name: true,
            subdomain: true,
          },
        },
      },
      orderBy: { created_at: "desc" },
    });

    return res.json({
      success: true,
      data: allAdmins,
    });
  } catch (err: any) {
    console.error("Error fetching institution admins:", err);
    return res.status(500).json({
      success: false,
      message: err.message || "Failed to fetch institution admins",
    });
  }
});

export default router;


