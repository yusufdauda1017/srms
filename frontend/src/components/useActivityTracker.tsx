import { useEffect, useRef } from "react";
import { useAuthStore } from "@stores/authStore";

const INACTIVITY_TIMEOUT = 15 * 60 * 1000; // 15 minutes total
const WARNING_TIME = 10 * 60 * 1000;       // Warning at 10 minutes
const MIN_RESET_INTERVAL = 30 * 1000;      // Minimum 30 seconds between timer resets

export const useActivityTracker = () => {
  const { user, setShowInactivityWarning } = useAuthStore();
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const warningTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lastResetRef = useRef<number>(0);
  const warningShownRef = useRef<boolean>(false);

  const resetActivityTimer = () => {
    const now = Date.now();
    
    // Debounce: Only reset if at least MIN_RESET_INTERVAL has passed since last reset
    if (now - lastResetRef.current < MIN_RESET_INTERVAL) {
      return;
    }
    
    lastResetRef.current = now;
    
    // Clear existing timers
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    if (warningTimeoutRef.current) clearTimeout(warningTimeoutRef.current);
    
    // Reset warning flag when activity is detected
    warningShownRef.current = false;
    
    // Hide warning modal if it's shown
    if (useAuthStore.getState().showInactivityWarning) {
      setShowInactivityWarning(false);
    }
    
    console.log("[Activity] User activity detected - timer reset");
    
    // Set warning timeout (10 minutes)
    warningTimeoutRef.current = setTimeout(() => {
      // Only show warning if it hasn't been shown in this cycle
      if (!warningShownRef.current) {
        console.log("[Activity] 10-minute inactivity reached - showing warning");
        warningShownRef.current = true;
        setShowInactivityWarning(true);
      }
    }, WARNING_TIME);
    
    // Set logout timeout (15 minutes total)
    timeoutRef.current = setTimeout(() => {
      console.log("[Activity] 15-minute inactivity reached - auto logout");
      handleAutoLogout();
    }, INACTIVITY_TIMEOUT);
  };

  const handleAutoLogout = () => {
    console.log("[Activity] Auto-logout triggered due to inactivity");
    
    // Clear all timers and refs
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    if (warningTimeoutRef.current) clearTimeout(warningTimeoutRef.current);
    
    // Hide warning modal
    setShowInactivityWarning(false);
    
    // Clear auth tokens
    localStorage.removeItem("token");
    localStorage.removeItem("tenantId");
    localStorage.removeItem("institutionSlug");
    
    // Logout user
    const { logout } = useAuthStore.getState();
    logout();
    
    // Redirect to login
    window.location.href = "/login";
  };

  useEffect(() => {
    if (!user) {
      // Clean up when user is not authenticated
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
      if (warningTimeoutRef.current) clearTimeout(warningTimeoutRef.current);
      return;
    }

    console.log("[Activity] Activity tracker started for user:", user.email);

    // List of user activity events
    const activityEvents = [
      "mousedown",    // Mouse click
      "mousemove",    // Mouse movement
      "keydown",      // Keyboard press
      "scroll",       // Page scroll
      "touchstart",   // Touch on mobile
      "click",        // Click (catch-all)
      "focus",        // Window focus
    ];

    // Set initial timers
    resetActivityTimer();

    // Add event listeners
    activityEvents.forEach((event) => {
      document.addEventListener(event, resetActivityTimer, true);
    });

    // Also track window focus regain (user switches back to tab)
    const handleFocus = () => {
      console.log("[Activity] Window focus regained - timer reset");
      resetActivityTimer();
    };
    window.addEventListener("focus", handleFocus);

    // Cleanup function
    return () => {
      console.log("[Activity] Activity tracker cleanup");
      
      // Remove all event listeners
      activityEvents.forEach((event) => {
        document.removeEventListener(event, resetActivityTimer, true);
      });
      window.removeEventListener("focus", handleFocus);

      // Clear timers
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
      if (warningTimeoutRef.current) clearTimeout(warningTimeoutRef.current);
    };
  }, [user, setShowInactivityWarning]);

  return {
    resetTimer: resetActivityTimer,
  };
};
