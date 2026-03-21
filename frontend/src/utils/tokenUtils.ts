/**
 * Token utility functions for managing JWT tokens
 */

interface TokenPayload {
  userId?: string;
  email?: string;
  role?: string;
  institutionId?: string;
  iat?: number;
  exp?: number;
  [key: string]: any;
}

/**
 * Decode JWT token without verification
 */
export function decodeToken(token: string): TokenPayload | null {
  try {
    const parts = token.split(".");
    if (parts.length !== 3) return null;

    const decoded = JSON.parse(atob(parts[1]));
    return decoded as TokenPayload;
  } catch (error) {
    console.error("Failed to decode token:", error);
    return null;
  }
}

/**
 * Check if token is expired
 */
export function isTokenExpired(token: string): boolean {
  try {
    const payload = decodeToken(token);
    if (!payload || !payload.exp) return true;

    // exp is in seconds, Date.now() is in milliseconds
    const expirationTime = payload.exp * 1000;
    const currentTime = Date.now();

    // Add 30 second buffer to expire token slightly early
    return currentTime > expirationTime - 30000;
  } catch (error) {
    console.error("Error checking token expiration:", error);
    return true;
  }
}

/**
 * Get token expiration time in seconds
 */
export function getTokenExpirationTime(token: string): number | null {
  try {
    const payload = decodeToken(token);
    return payload?.exp || null;
  } catch (error) {
    return null;
  }
}

/**
 * Get time until token expires in milliseconds
 */
export function getTimeUntilExpiration(token: string): number {
  try {
    const payload = decodeToken(token);
    if (!payload || !payload.exp) return 0;

    const expirationTime = payload.exp * 1000;
    const currentTime = Date.now();
    const timeLeft = expirationTime - currentTime;

    return Math.max(0, timeLeft);
  } catch (error) {
    return 0;
  }
}

/**
 * Clear auth tokens from localStorage
 */
export function clearAuthTokens() {
  localStorage.removeItem("token");
  localStorage.removeItem("tenantId");
  localStorage.removeItem("institutionSlug");
}

/**
 * Get stored token
 */
export function getStoredToken(): string | null {
  return localStorage.getItem("token");
}

/**
 * Check if user has valid token in storage
 */
export function hasValidToken(): boolean {
  const token = getStoredToken();
  if (!token) return false;
  return !isTokenExpired(token);
}
