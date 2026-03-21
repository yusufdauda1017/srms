import { FormEvent, useState, useEffect } from "react";
import { useAuthStore } from "@stores/authStore";
import { useInstitutionStore } from "@stores/institutionStore";
import { apiClient } from "@services/apiClient";
import { useNavigate } from "react-router-dom";
import { ArrowRight, Lock, Eye, EyeOff } from "lucide-react";
import { toastError, authToasts, validationToasts } from "@utils/toastHelper";
import { setInitializationComplete } from "@services/apiClient";
import { getTenantInfo } from "@utils/tenantDetection";

interface LoginPageProps {
  portalType?: 'admin' | 'institution';
  institutionName?: string;
  institutionLogo?: string;
  institutionColor?: string;
}

export function LoginPage({ portalType = 'admin' }: LoginPageProps = {}) {
  const navigate = useNavigate();
  const { setUser, setInitialized } = useAuthStore();
  const { institutions } = useInstitutionStore();
  const tenantInfo = getTenantInfo();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({});
  const [logoUrl, setLogoUrl] = useState<string | null>(null);
  
  const logo = '🏛️';
  const isAdmin = portalType === 'admin';

  // Get institution data from store
  const institution = institutions.find(
    (i) => i.subdomain?.toLowerCase() === tenantInfo.subdomain?.toLowerCase()
  );

  // Update logo URL when institution changes
  useEffect(() => {
    if (isAdmin || !institution?.logo_url) {
      setLogoUrl(null);
      return;
    }

    // Remove /api suffix if present to get the base URL
    const baseUrl = (import.meta.env.VITE_API_URL || 'http://localhost:3000').replace('/api', '');
    const newLogoUrl = `${baseUrl}${institution.logo_url}`;
    setLogoUrl(newLogoUrl);
  }, [isAdmin, institution]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setErrors({});

    // Validate inputs
    const newErrors: { email?: string; password?: string } = {};

    if (!email.trim()) {
      newErrors.email = "Email is required";
      toastError("Email required", "Please enter your email address");
    } else if (!email.includes("@")) {
      newErrors.email = "Please enter a valid email";
      validationToasts.invalidEmail();
    }

    if (!password) {
      newErrors.password = "Password is required";
      toastError("Password required", "Please enter your password");
    } else if (password.length < 6) {
      newErrors.password = "Password must be at least 6 characters";
      toastError("Password too short", "Password must be at least 6 characters");
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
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

        localStorage.setItem("token", token);

        if (user.institution) {
          localStorage.setItem("tenantId", user.institution.id);
          localStorage.setItem("institutionSlug", user.institution.slug);
        }

        setUser({
          id: user.id,
          email: user.email,
          role: user.role,
          firstName: user.firstName,
          lastName: user.lastName,
          institution: user.institution,
        });

        // Mark authentication as initialized so ProtectedRoute doesn't show loading
        setInitialized(true);
        setInitializationComplete();

        authToasts.loginSuccess();
        setTimeout(() => navigate("/dashboard"), 1500);
      } else if (!response.success && response.statusCode === 401) {
        // Invalid credentials
        setErrors({ email: " ", password: " " });
        authToasts.invalidCredentials();
      } else if (!response.success && response.statusCode === 400) {
        // Missing required fields
        toastError("Missing credentials", "Please provide email and password");
      } else if (!response.success && response.statusCode === 403) {
        // User account disabled
        authToasts.accountDisabled();
      } else if (!response.success) {
        toastError("Login failed", "Please check your credentials and try again");
      }
    } catch (err: any) {
      // Handle API errors
      const status = err.response?.status;

      if (status === 401) {
        // Invalid credentials
        setErrors({ email: " ", password: " " });
        authToasts.invalidCredentials();
      } else if (status === 400) {
        // Missing required fields
        toastError("Missing credentials", "Please provide email and password");
      } else if (status === 403) {
        // User account disabled
        authToasts.accountDisabled();
      } else if (status === 500) {
        toastError("Server error", "Something went wrong. Please try again.");
      } else {
        toastError("Login error", "An unexpected error occurred. Please try again.");
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
  <div className="min-h-screen w-full bg-white flex items-center justify-center px-4 py-12">
    {/* Background Gradient - Color change based on institution */}
    <div className="fixed inset-0 bg-gradient-to-br from-blue-50 via-white to-purple-50 pointer-events-none"></div>

    {/* Decorative Elements */}
    <div className="fixed inset-0 overflow-hidden pointer-events-none">
      <div className="absolute -top-40 -right-40 w-80 h-80 bg-blue-100 rounded-full mix-blend-multiply filter blur-3xl opacity-50"></div>
      <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-purple-100 rounded-full mix-blend-multiply filter blur-3xl opacity-50"></div>
    </div>

    {/* Main Content */}
    <div className="w-full max-w-lg mx-auto relative z-10">
      {/* Login Card */}
      <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl shadow-2xl overflow-hidden">

        {/* Gradient Header - Using institution primary color if available */}
        
        <div className="p-8 space-y-6">

          {/* Institution Logo & Avatar */}
          <div className="text-center space-y-4">
            {logoUrl ? (
              <img
                src={logoUrl}
                alt={institution?.name}
                className="w-20 h-20 rounded-xl object-cover mx-auto shadow-lg"
                onLoad={() => console.log('[LoginPage] Image loaded successfully:', logoUrl)}
                onError={(e) => {
                  console.error('[LoginPage] Image failed to load:', logoUrl);
                  console.error('[LoginPage] Error event:', e);
                  (e.target as HTMLImageElement).style.display = 'none';
                }}
              />
            ) : institution?.logo_url ? (
              <div className="w-20 h-20 rounded-xl mx-auto shadow-lg bg-gradient-to-br from-gray-200 to-gray-300 dark:from-gray-700 dark:to-gray-600 animate-pulse" />
            ) : isAdmin ? (
              <div className="inline-flex items-center justify-center w-20 h-20 text-4xl rounded-xl bg-gradient-to-br from-blue-100 to-purple-100 dark:from-blue-900/40 dark:to-purple-900/40 shadow-lg">
                {logo}
              </div>
            ) : institution?.color_primary ? (
              <div 
                className="inline-flex items-center justify-center w-20 h-20 text-3xl rounded-xl shadow-lg text-white font-bold"
                style={{ backgroundColor: institution.color_primary }}
              >
                {institution.name?.charAt(0).toUpperCase() || 'I'}
              </div>
            ) : (
              <div className="inline-flex items-center justify-center w-20 h-20 text-4xl rounded-xl bg-gradient-to-br from-blue-100 to-purple-100 dark:from-blue-900/40 dark:to-purple-900/40 shadow-lg">
                {logo}
              </div>
            )}

            <div className="space-y-2">
              <h1 className="text-3xl font-bold text-slate-900 dark:text-white">
                {isAdmin ? "Platform Admin" : (institution?.name || "Institution")}
              </h1>

              <p className="text-sm text-slate-600 dark:text-slate-400">
                {isAdmin
                  ? "Manage the entire SRMS platform"
                  : "Access your institution portal"}
              </p>
            </div>
          </div>

          {/* Login Form */}
          <form onSubmit={handleSubmit} className="space-y-5">

            {/* Email */}
            <div className="space-y-2">
              <label
                htmlFor="email"
                className="block text-sm font-semibold text-slate-700 dark:text-slate-300"
              >
                Email Address
              </label>

              <input
                id="email"
                type="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (errors.email) {
                    setErrors((prev) => ({ ...prev, email: undefined }));
                  }
                }}
                placeholder="your.email@example.com"
                className={`w-full px-4 py-3 rounded-lg border transition-all focus:outline-none focus:ring-2 ${
                  errors.email
                    ? "border-red-300 dark:border-red-500/50 bg-red-50 dark:bg-red-900/10 focus:ring-red-500"
                    : "border-slate-200 dark:border-slate-700/50 bg-white dark:bg-slate-800/50 focus:border-blue-500"
                } text-slate-900 dark:text-white placeholder:text-slate-400`}
                style={
                  !errors.email && institution?.color_primary
                    ? {
                        "--tw-ring-color": institution.color_primary,
                        borderColor: institution.color_primary,
                      } as React.CSSProperties
                    : undefined
                }
                required
                disabled={isLoading}
              />

              {errors.email && (
                <p className="text-xs font-medium text-red-600 dark:text-red-400">
                  {errors.email}
                </p>
              )}
            </div>

            {/* Password */}
            <div className="space-y-2">

              <div className="flex items-center justify-between">
                <label
                  htmlFor="password"
                  className="block text-sm font-semibold text-slate-700 dark:text-slate-300"
                >
                  Password
                </label>

                <button
                  type="button"
                  onClick={() => navigate("/forgot-password")}
                  className="text-xs text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 font-medium transition-colors"
                >
                  Forgot Password?
                </button>
              </div>

              <div className="relative">
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (errors.password) {
                      setErrors((prev) => ({
                        ...prev,
                        password: undefined,
                      }));
                    }
                  }}
                  placeholder="••••••••"
                  className={`w-full px-4 py-3 pr-12 rounded-lg border transition-all focus:outline-none focus:ring-2 ${
                    errors.password
                      ? "border-red-300 dark:border-red-500/50 bg-red-50 dark:bg-red-900/10 focus:ring-red-500"
                      : "border-slate-200 dark:border-slate-700/50 bg-white dark:bg-slate-800/50 focus:border-blue-500"
                  } text-slate-900 dark:text-white placeholder:text-slate-400`}
                  style={
                    !errors.password && institution?.color_primary
                      ? {
                          "--tw-ring-color": institution.color_primary,
                          borderColor: institution.color_primary,
                        } as React.CSSProperties
                      : undefined
                  }
                  required
                  disabled={isLoading}
                />

                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 transition-colors"
                >
                  {showPassword ? (
                    <EyeOff className="w-5 h-5" />
                  ) : (
                    <Eye className="w-5 h-5" />
                  )}
                </button>
              </div>

              {errors.password && (
                <p className="text-xs font-medium text-red-600 dark:text-red-400">
                  {errors.password}
                </p>
              )}
            </div>

            {/* Submit Button - Using institution color */}
            <button
              type="submit"
              disabled={isLoading || !email || !password}
              className="w-full py-3 text-white font-semibold rounded-lg transition-all flex items-center justify-center gap-2 shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed"
              style={{
                background: institution?.color_primary || 'linear-gradient(to right, #3b82f6, #2563eb)',
              }}
            >
              {isLoading ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  Signing in...
                </>
              ) : (
                <>
                  <Lock className="w-5 h-5" />
                  Sign In
                  <ArrowRight className="w-5 h-5" />
                </>
              )}
            </button>

          </form>

          {/* Divider */}
          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-slate-200 dark:border-slate-700"></div>
            </div>

            <div className="relative flex justify-center text-xs">
              <span className="px-2 bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-400">
                Secure Login
              </span>
            </div>
          </div>

          {/* Footer */}
          <div className="text-center text-xs text-slate-500 dark:text-slate-400 space-y-1">
            <p className="opacity-70">© 2026 All Rights Reserved</p>
          </div>

        </div>
      </div>
    </div>
  </div>
);
}