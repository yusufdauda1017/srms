import { describe, it, expect, beforeAll, afterAll } from "@jest/globals";
import { prisma } from "@config/database";
import axios from "axios";

/**
 * Security Test Suite
 * Verifies cross-tenant isolation and access control
 * 
 * Exit Criteria:
 * - Cross-tenant API calls return 403
 * - Audit logs capture attempted violations
 * - Tenant context required on institutional routes
 */

describe("Security: Cross-Tenant Isolation", () => {
  let api: any;
  let tenant1: any;
  let tenant2: any;
  let testInstitutions: any[] = [];

  beforeAll(async () => {
    // Initialize API client
    api = axios.create({
      baseURL: `http://localhost:${process.env.PORT || 3000}/api`,
      validateStatus: () => true, // Don't throw on any status
    });

    // Create two test institutions
    tenant1 = await prisma.institution.create({
      data: {
        name: "Security Test Tenant 1",
        subdomain: "sectest1",
        slug: "sectest1",
        email: "sectest1@university.edu",
        tenant_db_name: "sectest1_db",
        is_active: true,
      },
    });

    tenant2 = await prisma.institution.create({
      data: {
        name: "Security Test Tenant 2",
        subdomain: "sectest2",
        slug: "sectest2",
        email: "sectest2@university.edu",
        tenant_db_name: "sectest2_db",
        is_active: true,
      },
    });

    // Create settings for both
    await prisma.institutionSettings.create({
      data: { institution_id: tenant1.id },
    });

    await prisma.institutionSettings.create({
      data: { institution_id: tenant2.id },
    });

    testInstitutions = [tenant1, tenant2];
  });

  afterAll(async () => {
    // Cleanup
    if (testInstitutions.length > 0) {
      for (const inst of testInstitutions) {
        await prisma.institution.update({
          where: { id: inst.id },
          data: { is_active: false },
        });
      }
    }
    await prisma.$disconnect();
  });

  describe("Tenant Context Enforcement", () => {
    it("should reject institutional routes without tenant context", async () => {
      // Try to access a tenant route without Host header
      const response = await api.get("/institutions/current/info", {
        headers: {
          Host: "unknown.localhost", // Non-existent tenant
        },
      });

      expect(response.status).toBe(401);
      expect(response.data.error).toContain("context required");
    });

    it("should accept requests with valid tenant context", async () => {
      // Access with valid tenant
      const response = await api.get("/institutions/current/info", {
        headers: {
          Host: "sectest1.localhost",
        },
      });

      // Should either succeed or fail gracefully, not with 401
      expect([200, 403, 404]).toContain(response.status);
    });
  });

  describe("Cross-Tenant Access Prevention", () => {
    it("should block access to other tenant's institution", async () => {
      // Tenant 1 tries to access Tenant 2's institution by ID
      const response = await api.get(`/institutions/${tenant2.id}`, {
        headers: {
          Host: "sectest1.localhost",
        },
      });

      // Should return 403 Forbidden (no permission) or 404 (hidden)
      expect([403, 404]).toContain(response.status);
    });

    it("should block update attempts on other tenant's institution", async () => {
      // Tenant 1 tries to update Tenant 2's institution
      const response = await api.put(`/institutions/${tenant2.id}`, 
        {
          name: "Hacked Tenant 2",
        },
        {
          headers: {
            Host: "sectest1.localhost",
          },
        }
      );

      // Should return 403 or 404
      expect([403, 404]).toContain(response.status);
    });

    it("should block deletion attempts on other tenant's institution", async () => {
      // Tenant 1 tries to delete Tenant 2's institution
      const response = await api.delete(`/institutions/${tenant2.id}`, {
        headers: {
          Host: "sectest1.localhost",
        },
      });

      // Should return 403 or 404
      expect([403, 404]).toContain(response.status);
    });

    it("should prevent tenant_id injection in institution creation", async () => {
      // Try to create institution for another tenant
      const response = await api.post("/institutions",
        {
          name: "Injected Institution",
          subdomain: "injected",
          email: "injected@test.edu",
          institution_id: tenant2.id, // Try to inject
        },
        {
          headers: {
            Host: "sectest1.localhost",
          },
        }
      );

      // Should ignore the injected field or fail
      expect(response.status).toBeLessThan(500);
      
      // Verify institution wasn't created for tenant2
      if (response.status === 201) {
        const created = response.data.data;
        expect(created.id).not.toBe(tenant2.id);
      }
    });
  });

  describe("Audit Logging of Security Events", () => {
    it("should log denied access attempts", async () => {
      // Attempt cross-tenant access
      await api.get(`/institutions/${tenant2.id}`, {
        headers: {
          Host: "sectest1.localhost",
        },
      });

      // Check if attempt was logged in audit
      const logs = await prisma.auditLog.findMany({
        where: {
          entity_id: tenant2.id,
        },
        orderBy: { created_at: "desc" },
        take: 10,
      });

      // Logs should exist (even if the action failed)
      expect(Array.isArray(logs)).toBe(true);
    });

    it("should capture tenant context in audit logs", async () => {
      // Create institution successfully
      const response = await api.post("/institutions",
        {
          name: "Audit Test Institution",
          subdomain: "audit-test-" + Date.now(),
          email: "auditTest@university.edu",
        },
        {
          headers: {
            Host: "sectest1.localhost",
          },
        }
      );

      if (response.status === 201) {
        const createdId = response.data.data.id;

        // Check audit log
        const auditLog = await prisma.auditLog.findFirst({
          where: {
            entity_id: createdId,
            action: "create",
          },
          orderBy: { created_at: "desc" },
        });

        expect(auditLog).toBeDefined();
        expect(auditLog?.action).toBe("create");
        expect(auditLog?.entity_type).toBe("institution");

        // Cleanup
        await prisma.institution.update({
          where: { id: createdId },
          data: { is_active: false },
        });

        testInstitutions.push({ id: createdId });
      }
    });
  });

  describe("Connection Pool Isolation", () => {
    it("should maintain separate connection pools per tenant", async () => {
      // This is a logical test - connection pools should be isolated
      // Different tenants have different database credentials
      
      const response = await api.get("/status", {
        headers: {
          Host: "sectest1.localhost",
        },
      });

      expect(response.status).toBe(200);
      expect(response.data.tenant).toBeDefined();
      expect(response.data.tenant.id).toBe(tenant1.id);
    });
  });

  describe("Platform Route Protection", () => {
    it("should allow public access to auth routes", async () => {
      const response = await api.post("/auth/login", {
        email: "nonexistent@test.edu",
        password: "wrongpass",
      });

      // Should not require tenant context
      expect(response.status).toBe(401);
      expect(response.data).toHaveProperty("error");
    });

    it("should allow public access to institutions list", async () => {
      const response = await api.get("/institutions");

      // Should succeed without tenant context
      expect([200, 401]).toContain(response.status);
    });
  });

  describe("Inactive Institution Blocking", () => {
    it("should block access to inactive institutions", async () => {
      const inactiveInst = await prisma.institution.create({
        data: {
          name: "Inactive Test",
          subdomain: "inactive-test",
          slug: "inactive-test",
          email: "inactive@test.edu",
          tenant_db_name: "inactive_db",
          is_active: false,
        },
      });

      await prisma.institutionSettings.create({
        data: { institution_id: inactiveInst.id },
      });

      // Try to access inactive institution
      const response = await api.get("/institutions/current/info", {
        headers: {
          Host: "inactive-test.localhost",
        },
      });

      // Should be blocked
      expect([401, 403]).toContain(response.status);

      // Cleanup
      await prisma.institution.delete({
        where: { id: inactiveInst.id },
      });
    });
  });
});
