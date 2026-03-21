import { useEffect, useRef } from "react";
import { useAuthStore } from "@stores/authStore";
import { hasValidToken, clearAuthTokens } from "@utils/tokenUtils";
import { apiClient } from "@services/apiClient";

/**
 * SessionValidator - Handles session validation on app visibility changes
 * Ensures that expired tokens are cleared when user returns from sleep/hibernate
 */
export function useSessionValidator() {
  const { user, logout } = useAuthStore();
  const lastValidationRef = useRef<number>(0);
  const VALIDATION_INTERVAL = 5000; // Validate every 5 seconds minimum

  useEffect(() => {
    if (!user) return;

    // Handle visibility change (when tab comes back to focus or browser wakes up)
    const handleVisibilityChange = async () => {
      if (document.hidden) {
        console.log("[SessionValidator] Page hidden");
        return;
      }

      console.log("[SessionValidator] Page visible - validating session");
      const now = Date.now();

      // Throttle validation to avoid excessive calls
      if (now - lastValidationRef.current < VALIDATION_INTERVAL) {
        console.log("[SessionValidator] Validation throttled");
        return;
      }

      lastValidationRef.current = now;

      // Validate token on become visible
      try {
        if (!hasValidToken()) {
          console.log("[SessionValidator] Token is expired, clearing session");
          clearAuthTokens();
          logout();
          window.location.href = "/login";
          return;
        }

        // Verify with backend
        const response = await apiClient.get<any>("/auth/me");

        if (!response.success) {
          console.log("[SessionValidator] Backend validation failed, clearing session");
          clearAuthTokens();
          logout();
          window.location.href = "/login";
        } else {
          console.log("[SessionValidator] Session valid");
        }
      } catch (error) {
        console.error("[SessionValidator] Validation error:", error);
        // On error, check if token is at least not expired
        if (!hasValidToken()) {
          clearAuthTokens();
          logout();
          window.location.href = "/login";
        }
      }
    };

    // Handle page visibility change
    document.addEventListener("visibilitychange", handleVisibilityChange);

    // Handle online/offline changes (for network transitions)
    const handleOnline = () => {
      console.log("[SessionValidator] Network online - validating session");
      handleVisibilityChange();
    };

    window.addEventListener("online", handleOnline);

    // Handle beforeunload to ensure cleanup
    const handleBeforeUnload = () => {
      // Token will be re-validated on next app startup
    };

    window.addEventListener("beforeunload", handleBeforeUnload);

    return () => {
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("beforeunload", handleBeforeUnload);
    };
  }, [user, logout]);
}
