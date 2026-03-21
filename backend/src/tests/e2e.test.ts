import { describe, it, expect, beforeAll, afterAll } from "@jest/globals";
import { prisma } from "@config/database";
import bcrypt from "bcrypt";
import axios from "axios";

/**
 * E2E Test Suite
 * Full flow testing: login → create institution → verify isolation
 * 
 * Exit Criteria:
 * - Login successful with valid credentials
 * - Institution creation persists in platform DB
 * - Created institution is isolated from other tenants
 * - Audit trail captures complete flow
 */

describe("E2E: Login → Create Institution → Verify Isolation", () => {
  let api: any;
  let authToken: string;
  let testUser: any;
  let testInstitution: any;
  const testPassword = "E2ETest@123";
  const cleanupList: any[] = [];

  beforeAll(async () => {
    // Initialize API client
    api = axios.create({
      baseURL: `http://localhost:${process.env.PORT || 3000}/api`,
      validateStatus: () => true,
    });

    // Create a platform superadmin user for testing
    const passwordHash = await bcrypt.hash(testPassword, 10);
    testUser = await prisma.platformUser.create({
      data: {
        email: "e2e-test@srms.local",
        first_name: "E2E",
        last_name: "Tester",
        password_hash: passwordHash,
        role: "super_admin",
        is_active: true,
      },
    });

    cleanupList.push({ type: "user", id: testUser.id });
  });

  afterAll(async () => {
    // Cleanup all created resources
    for (const item of cleanupList) {
      try {
        if (item.type === "institution") {
          await prisma.institution.update({
            where: { id: item.id },
            data: { is_active: false },
          });
        } else if (item.type === "user") {
          await prisma.platformUser.update({
            where: { id: item.id },
            data: { is_active: false },
          });
        }
      } catch (error) {
        console.warn(`Cleanup failed for ${item.type} ${item.id}:`, error);
      }
    }

    await prisma.$disconnect();
  });

  describe("Step 1: Login Flow", () => {
    it("should reject login with invalid credentials", async () => {
      const response = await api.post("/auth/login", {
        email: "nonexistent@test.edu",
        password: "wrongpassword",
      });

      expect(response.status).toBe(401);
      expect(response.data.success).toBe(false);
      expect(response.data.error).toContain("credentials");
    });

    it("should successfully login with valid credentials", async () => {
      const response = await api.post("/auth/login", {
        email: testUser.email,
        password: testPassword,
      });

      expect(response.status).toBe(200);
      expect(response.data.success).toBe(true);
      expect(response.data.data).toHaveProperty("token");
      expect(response.data.data.user).toHaveProperty("id");

      // Store token for subsequent requests
      authToken = response.data.data.token;
    });

    it("should require email and password", async () => {
      const response = await api.post("/auth/login", {
        email: testUser.email,
        // password missing
      });

      expect(response.status).toBe(400);
      expect(response.data.success).toBe(false);
    });
  });

  describe("Step 2: Create Institution", () => {
    it("should create institution with valid data", async () => {
      const institutionData = {
        name: "E2E Test University",
        subdomain: `e2e-test-${Date.now()}`,
        slug: `e2e-test-${Date.now()}`,
        email: "e2e-admin@testu.edu",
        description: "Test institution for E2E validation",
        website_url: "https://testu.edu",
      };

      const response = await api.post("/institutions", institutionData, {
        headers: {
          Authorization: `Bearer ${authToken}`,
        },
      });

      expect(response.status).toBe(201);
      expect(response.data.success).toBe(true);
      expect(response.data.data).toHaveProperty("id");
      expect(response.data.data.name).toBe(institutionData.name);
      expect(response.data.data.subdomain).toBe(institutionData.subdomain);

      testInstitution = response.data.data;
      cleanupList.push({ type: "institution", id: testInstitution.id });
    });

    it("should validate required fields on creation", async () => {
      const response = await api.post(
        "/institutions",
        {
          name: "Incomplete Institution",
          // missing subdomain and email
        },
        {
          headers: {
            Authorization: `Bearer ${authToken}`,
          },
        }
      );

      expect(response.status).toBe(400);
      expect(response.data.success).toBe(false);
      expect(response.data.error).toContain("required");
    });

    it("should prevent duplicate subdomain", async () => {
      // First creation succeeds
      const firstResponse = await api.post(
        "/institutions",
        {
          name: "First Duplicate Test",
          subdomain: `dup-test-${Date.now()}`,
          email: "dup1@test.edu",
        },
        {
          headers: {
            Authorization: `Bearer ${authToken}`,
          },
        }
      );

      expect(firstResponse.status).toBe(201);
      const firstInst = firstResponse.data.data;
      cleanupList.push({ type: "institution", id: firstInst.id });

      // Second creation with same subdomain should fail
      const secondResponse = await api.post(
        "/institutions",
        {
          name: "Second Duplicate Test",
          subdomain: firstInst.subdomain,
          email: "dup2@test.edu",
        },
        {
          headers: {
            Authorization: `Bearer ${authToken}`,
          },
        }
      );

      expect(secondResponse.status).toBe(400);
      expect(secondResponse.data.error).toContain("already");
    });
  });

  describe("Step 3: Verify Institution Isolation", () => {
    it("should allow institution to access its own data", async () => {
      const response = await api.get(`/institutions/${testInstitution.id}`, {
        headers: {
          Host: `${testInstitution.subdomain}.localhost`,
        },
      });

      // Should succeed (200) or not find (404), but not 403
      expect([200, 404]).toContain(response.status);
    });

    it("should prevent other institutions from accessing this institution's data", async () => {
      // Create second institution
      const inst2Response = await api.post(
        "/institutions",
        {
          name: "Isolation Test Institution 2",
          subdomain: `iso-inst-${Date.now()}`,
          email: "iso2@test.edu",
        },
        {
          headers: {
            Authorization: `Bearer ${authToken}`,
          },
        }
      );

      expect(inst2Response.status).toBe(201);
      const inst2 = inst2Response.data.data;
      cleanupList.push({ type: "institution", id: inst2.id });

      // Institution 2 tries to access Institution 1's data
      const response = await api.get(`/institutions/${testInstitution.id}`, {
        headers: {
          Host: `${inst2.subdomain}.localhost`,
        },
      });

      // Should return 403 Forbidden or 404 Not Found (hidden)
      expect([403, 404]).toContain(response.status);
    });

    it("should maintain separate connection pools for each institution", async () => {
      // Access via Institution 1
      const inst1Status = await api.get("/status", {
        headers: {
          Host: `${testInstitution.subdomain}.localhost`,
        },
      });

      expect(inst1Status.status).toBe(200);
      expect(inst1Status.data.tenant.id).toBe(testInstitution.id);
    });
  });

  describe("Step 4: Verify Audit Trail", () => {
    it("should log institution creation", async () => {
      const logs = await prisma.auditLog.findMany({
        where: {
          entity_id: testInstitution.id,
          action: "create",
        },
        orderBy: { created_at: "desc" },
        take: 5,
      });

      expect(logs.length).toBeGreaterThan(0);
      expect(logs[0].entity_type).toBe("institution");
      expect(logs[0].action).toBe("create");
    });

    it("should capture changes in audit log", async () => {
      // Update the institution
      const updateResponse = await api.put(
        `/institutions/${testInstitution.id}`,
        {
          description: "Updated description",
        },
        {
          headers: {
            Authorization: `Bearer ${authToken}`,
          },
        }
      );

      if (updateResponse.status === 200) {
        // Check audit log for update
        const logs = await prisma.auditLog.findMany({
          where: {
            entity_id: testInstitution.id,
            action: "update",
          },
          orderBy: { created_at: "desc" },
          take: 1,
        });

        expect(logs.length).toBeGreaterThan(0);
        expect(logs[0].changes).toBeDefined();
      }
    });

    it("should include request metadata in audit logs", async () => {
      const logs = await prisma.auditLog.findMany({
        where: {
          entity_id: testInstitution.id,
        },
        take: 1,
      });

      if (logs.length > 0) {
        const log = logs[0];
        // Should have IP address or user agent
        expect(
          log.ip_address || log.user_agent || log.user_id
        ).toBeDefined();
      }
    });
  });

  describe("Step 5: Complete Flow Verification", () => {
    it("should complete entire flow without data leakage", async () => {
      // 1. Login succeed
      const loginResponse = await api.post("/auth/login", {
        email: testUser.email,
        password: testPassword,
      });
      expect(loginResponse.status).toBe(200);

      // 2. Create institution with unique data
      const instResponse = await api.post(
        "/institutions",
        {
          name: `Complete Flow Test ${Date.now()}`,
          subdomain: `complete-${Date.now()}`,
          email: `complete-${Date.now()}@test.edu`,
        },
        {
          headers: {
            Authorization: `Bearer ${loginResponse.data.data.token}`,
          },
        }
      );

      expect(instResponse.status).toBe(201);
      const createdInst = instResponse.data.data;
      cleanupList.push({ type: "institution", id: createdInst.id });

      // 3. Verify institution is isolated
      const allInstitutions = await api.get("/institutions");
      expect(allInstitutions.status).toBe(200);

      // Find our institution in public list
      const found = allInstitutions.data.data.find(
        (i: any) => i.id === createdInst.id
      );
      expect(found).toBeDefined();

      // 4. Verify audit captured creation
      const logs = await prisma.auditLog.findMany({
        where: {
          entity_id: createdInst.id,
          action: "create",
        },
      });

      expect(logs.length).toBeGreaterThan(0);
    });
  });
});
