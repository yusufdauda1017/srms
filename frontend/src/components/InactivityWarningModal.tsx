import { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import { useAuthStore } from "@stores/authStore";
import { AlertTriangle, Clock } from "lucide-react";

interface InactivityWarningModalProps {
  isOpen: boolean;
}

/**
 * Inactivity Warning Modal
 * Appears ONCE at 10 minutes of inactivity
 * Shows 5-minute countdown to automatic logout
 * 
 * Timeline:
 * - 0-10 min: Normal usage
 * - 10 min: Warning modal appears (ONCE)
 * - 10-15 min: 5-minute countdown
 * - 15 min: Auto logout if user ignores warning
 */
export function InactivityWarningModal({ isOpen }: InactivityWarningModalProps) {
  const [countdown, setCountdown] = useState(5 * 60); // 5 minutes in seconds
  const { setShowInactivityWarning } = useAuthStore();

  // Update countdown every second
  useEffect(() => {
    if (!isOpen) {
      setCountdown(5 * 60);
      return;
    }

    const interval = setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) {
          // Auto logout when countdown reaches 0
          clearInterval(interval);
          handleAutoLogout();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [isOpen]);

  const handleExtendSession = () => {
    // Close warning modal and reset activity timer
    setShowInactivityWarning(false);
    // Trigger a mousedown event to reset the activity tracker timer
    document.dispatchEvent(new Event("mousedown"));
  };

  const handleAutoLogout = () => {
    // Clear auth
    localStorage.removeItem("token");
    localStorage.removeItem("tenantId");
    localStorage.removeItem("institutionSlug");
    setShowInactivityWarning(false);
    // Redirect to login
    window.location.href = "/login";
  };

  if (!isOpen) return null;

  const minutes = Math.floor(countdown / 60);
  const seconds = countdown % 60;

  const content = (
    <>
      {/* Backdrop with blur */}
      <div className="fixed inset-0 bg-black/60 z-40 backdrop-blur-sm" />

      {/* Modal */}
      <div className="fixed inset-0 flex items-center justify-center z-50 p-4">
        <div className="w-full max-w-md bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-amber-200 dark:border-amber-900/50">
          {/* Header */}
          <div className="flex items-center gap-3 p-6 border-b border-amber-200 dark:border-amber-900/50 bg-amber-50 dark:bg-amber-900/20 rounded-t-2xl">
            <div className="flex items-center justify-center w-12 h-12 rounded-lg bg-amber-100 dark:bg-amber-900/40">
              <AlertTriangle className="w-6 h-6 text-amber-600 dark:text-amber-400" />
            </div>
            <div>
              <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
                Inactivity Warning
              </h2>
              <p className="text-sm text-slate-600 dark:text-slate-400">
                You've been inactive for 10 minutes
              </p>
            </div>
          </div>

          {/* Body */}
          <div className="p-6 space-y-4">
            {/* Countdown */}
            <div className="text-center py-4">
              <p className="text-sm text-slate-600 dark:text-slate-400 mb-3">
                You will be logged out in:
              </p>
              <div className="flex items-center justify-center gap-2">
                <Clock className="w-5 h-5 text-amber-600 dark:text-amber-400" />
                <div className="text-4xl font-mono font-bold text-amber-600 dark:text-amber-400 tracking-wider">
                  {minutes}:{seconds.toString().padStart(2, "0")}
                </div>
              </div>
            </div>

            {/* Message */}
            <div className="p-4 rounded-lg bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-900/40">
              <p className="text-sm text-amber-900 dark:text-amber-100">
                For security reasons, you'll be logged out if you remain inactive. Click "Continue Session" to stay logged in.
              </p>
            </div>

            {/* Buttons */}
            <div className="flex gap-3 pt-4">
              <button
                onClick={handleAutoLogout}
                className="flex-1 px-4 py-2.5 rounded-lg border border-red-300 dark:border-red-900/50 text-red-700 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors font-medium"
              >
                Logout Now
              </button>
              <button
                onClick={handleExtendSession}
                className="flex-1 px-4 py-2.5 rounded-lg bg-amber-600 hover:bg-amber-700 dark:bg-amber-600 dark:hover:bg-amber-700 text-white font-medium transition-colors"
              >
                Continue Session
              </button>
            </div>
          </div>

          {/* Footer Note */}
          <div className="px-6 py-3 border-t border-slate-200 dark:border-slate-700 text-xs text-slate-500 dark:text-slate-500">
            Clicking anywhere on the page also extends your session
          </div>
        </div>
      </div>
    </>
  );

  // Render using createPortal to avoid z-index stacking issues
  return createPortal(content, document.body);
}
