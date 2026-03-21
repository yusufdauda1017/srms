/**
 * Client-side tenant detection utilities
 * Detects which tenant/institution the user is accessing based on hostname
 */

export interface TenantInfo {
  subdomain: string | null;
  isAdmin: boolean;
  institution: string | null;
  isTenant: boolean;
}

/**
 * Get tenant info from the current hostname
 *
 * Examples:
 * - localhost → { subdomain: null, isAdmin: false, institution: null, isTenant: false }
 * - admin.localhost → { subdomain: null, isAdmin: true, institution: null, isTenant: false }
 * - gsu.localhost → { subdomain: "gsu", isAdmin: false, institution: "gsu", isTenant: true }
 */
export function getTenantInfo(): TenantInfo {
  const hostname = window.location.hostname;
  const parts = hostname.split(".");

  // Single word (localhost) = landing page / root
  if (parts.length === 1) {
    return {
      subdomain: null,
      isAdmin: false,
      institution: null,
      isTenant: false,
    };
  }

  // Check if it's admin subdomain
  if (parts[0] === "admin") {
    return {
      subdomain: null,
      isAdmin: true,
      institution: null,
      isTenant: false,
    };
  }

  // Otherwise it's a tenant institution
  return {
    subdomain: parts[0],
    isAdmin: false,
    institution: parts[0],
    isTenant: true,
  };
}

/**
 * Build tenant URL
 *
 * Examples:
 * - buildTenantUrl("gsu", "/login") → http://gsu.localhost:5174/login
 * - buildTenantUrl(null, "/dashboard") → http://admin.localhost:5174/dashboard
 */
export function buildTenantUrl(subdomain: string | null, path: string): string {
  const protocol = window.location.protocol;
  const port = window.location.port ? `:${window.location.port}` : "";
  const hostname = subdomain
    ? `${subdomain}.${window.location.hostname.split(".").slice(1).join(".")}`
    : `admin.${window.location.hostname.split(".").slice(1).join(".")}`;

  return `${protocol}//${hostname}${port}${path}`;
}

/**
 * Check if user is in admin panel
 */
export function isAdminPanel(): boolean {
  return getTenantInfo().isAdmin;
}

/**
 * Check if user is in a tenant portal
 */
export function isTenantPortal(): boolean {
  return !getTenantInfo().isAdmin && getTenantInfo().subdomain !== null;
}

/**
 * Get current institution subdomain
 */
export function getCurrentInstitution(): string | null {
  return getTenantInfo().subdomain;
}
