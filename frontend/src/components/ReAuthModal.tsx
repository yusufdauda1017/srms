import { useState, FormEvent } from "react";
import { createPortal } from "react-dom";
import { useAuthStore } from "@stores/authStore";
import { apiClient } from "@services/apiClient";
import { Lock, AlertTriangle, Shield } from "lucide-react";

interface ReAuthModalProps {
  isOpen: boolean;
  email: string;
  onSuccess: () => void;
  onCancel: () => void;
}

/**
 * Re-Authentication Modal - For Critical Actions ONLY
 * 
 * This is NOT for session/token expiration (use inactivity warning for that)
 * This is ONLY shown when user performs critical/sensitive operations like:
 * - Creating a new institution
 * - Deleting an institution
 * - Changing admin roles
 * - Other system-level changes
 * 
 * Purpose: Verify the current user is really the account owner
 * before allowing dangerous operations to proceed
 */
export function ReAuthModal({ isOpen, email, onSuccess, onCancel }: ReAuthModalProps) {
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [attemptCount, setAttemptCount] = useState(0);
  const [error, setError] = useState("");
  const { setUser } = useAuthStore();

  const maxAttempts = 3;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError("");

    if (!password) {
      setError("Password is required");
      setIsLoading(false);
      return;
    }

    try {
      const response = await apiClient.post<any>("/auth/login", {
        email,
        password,
      });

      if (response.success && response.data) {
        const token = (response as any).token;
        const user = response.data;

        // Update token
        localStorage.setItem("token", token);

        // Update user in store
        setUser({
          id: user.id,
          email: user.email,
          firstName: user.firstName,
          lastName: user.lastName,
          role: user.role,
          institution: user.institution,
        });

        // Clear password and trigger retry
        setPassword("");
        setAttemptCount(0);
        setError("");

        // Small delay to ensure token is set
        setTimeout(() => {
          onSuccess();
        }, 300);
      } else if (response.statusCode === 401) {
        const newAttempt = attemptCount + 1;
        setAttemptCount(newAttempt);

        if (newAttempt >= maxAttempts) {
          setError("Too many failed attempts. Please login again.");
          setTimeout(() => {
            onCancel();
            window.location.href = "/login";
          }, 2000);
        } else {
          setError("Invalid password. Please try again.");
          setPassword("");
        }
      } else {
        setError("Re-authentication failed. Please try again.");
      }
    } catch (err: any) {
      const newAttempt = attemptCount + 1;
      setAttemptCount(newAttempt);

      if (newAttempt >= maxAttempts) {
        setError("Too many failed attempts. Please login again.");
        setTimeout(() => {
          onCancel();
          window.location.href = "/login";
        }, 2000);
      } else {
        setError("An error occurred. Please try again.");
        setPassword("");
      }
    } finally {
      setIsLoading(false);
    }
  };

  if (!isOpen) return null;

  const content = (
    <>
      {/* Backdrop */}
      <div className="fixed inset-0 bg-black/50 z-40" />

      {/* Modal - Compact */}
      <div className="fixed inset-0 flex items-center justify-center z-50 p-4">
        <div className="w-full max-w-sm bg-white dark:bg-slate-900 rounded-lg shadow-lg border border-slate-200 dark:border-slate-700 overflow-hidden">
          {/* Header */}
          <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">
              Confirm Your Identity
            </h2>
           
          </div>

          {/* Body */}
          <form onSubmit={handleSubmit} className="p-5 space-y-4">

            {/* Email (Read-only) */}
            <div className="space-y-1">
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Email Address
              </label>
              <input
                type="email"
                value={email}
                disabled
                className="w-full px-3 py-2 rounded border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50 text-slate-700 dark:text-slate-300 cursor-not-allowed text-xs"
              />
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Current account (not editable)
              </p>
            </div>

            {/* Password */}
            <div className="space-y-1">
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Password
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                className="w-full px-3 py-2 rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500 text-xs"
                autoFocus
              />
              <p className="text-xs text-slate-500 dark:text-slate-400">
                We need your password to confirm this is you
              </p>
            </div>

            {/* Error Message */}
            {error && (
              <div className="p-2 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-900/40 rounded text-xs text-red-900 dark:text-red-100">
                <strong>{error}</strong>
                {attemptCount > 0 && attemptCount < maxAttempts && (
                  <p className="text-xs mt-1">Attempt {attemptCount} of {maxAttempts}</p>
                )}
              </div>
            )}

            {/* Buttons */}
            <div className="flex gap-3 pt-1">
              <button
                type="button"
                onClick={onCancel}
                disabled={isLoading}
                className="flex-1 px-3 py-2 rounded border border-slate-300 dark:border-slate-600 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 text-xs font-medium disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isLoading || !password}
                className="flex-1 px-3 py-2 rounded bg-blue-600 hover:bg-blue-700 text-white text-xs font-medium disabled:opacity-50 flex items-center justify-center gap-1"
              >
                {isLoading ? (
                  <>
                    <div className="w-3 h-3 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    Verifying...
                  </>
                ) : (
                  <>
                    <Lock className="w-3 h-3" />
                    Confirm & Continue
                  </>
                )}
              </button>
            </div>
          </form>

         
        </div>
      </div>
    </>
  );

  return createPortal(content, document.body);
}
