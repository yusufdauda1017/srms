import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { ThemeProvider } from "@components/ThemeProvider";
import { SidebarProvider } from "@contexts/SidebarContext";
import { ReAuthModal } from "@components/ReAuthModal";
import { InactivityWarningModal } from "@components/InactivityWarningModal";
import { AuthLayout } from "@components/AuthLayout";
import { LandingLayout } from "@components/LandingLayout";
import { AdminLayout } from "@components/AdminLayout";
import { Toaster } from "sonner";
// Public pages
import { LandingPage } from "@pages/public/LandingPage";
import { LoginPage } from "@pages/public/LoginPage";
// Admin Portal pages
import { SuperAdminDashboard } from "@pages/admin/Dashboard";
import { SuperAdminInstitutions } from "@pages/admin/Institutions";
import { SuperAdminUsers } from "@pages/admin/Users";
import { SuperAdminSettings } from "@pages/admin/Settings";
import { AdminInstitutionUsers } from "@pages/admin/InstitutionUsers";
// Institution Portal pages
import { InstitutionDashboard } from "@pages/institution/Dashboard";
import { InstitutionUsers } from "@pages/institution/Users";
import { useAuthStore } from "@stores/authStore";
import { useInstitutionStore } from "@stores/institutionStore";
import { getTenantInfo } from "@utils/tenantDetection";
import { apiClient, onReAuthSuccess, onReAuthFailed, setInitializationComplete } from "@services/apiClient";
import { useActivityTracker } from "@components/useActivityTracker";
import { useSessionValidator } from "@hooks/useSessionValidator";
import { hasValidToken, clearAuthTokens } from "@utils/tokenUtils";
import { useState, useEffect, useRef } from "react";
import "@/index.css";

// Activity Tracking Component - Monitors inactivity and handles re-auth
function ActivityTracking() {
  const { user } = useAuthStore();
  
  // Start activity tracking when user is authenticated
  useActivityTracker();
  
  // Add session validation
  useSessionValidator();
  
  if (!user) return null;
  
  return null;
}

// Protected route wrapper
function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { user, isInitialized } = useAuthStore();
  const token = localStorage.getItem("token");
  
  // Show loading while auth is initializing
  if (!isInitialized) {
    return (
      <div className="h-screen w-screen flex items-center justify-center bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-800">
        <div className="space-y-4 text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="text-slate-600 dark:text-slate-400">Loading...</p>
        </div>
      </div>
    );
  }
  
  if (!user && !token) {
    return <Navigate to="/login" />;
  }
  
  return <>{children}</>;
}

// Tenant validator component - checks if institution exists
function TenantValidator() {
  // Get tenant info immediately (synchronous) - no waiting
  const tenantInfo = getTenantInfo();
  const [debugInfo, setDebugInfo] = useState<any>(null);
  const validationAttemptedRef = useRef<string | null>(null);
  
  // Get institutions from global store
  const { institutions, isLoading, getInstitutionBySubdomain } = useInstitutionStore();

  useEffect(() => {
    // Only validate if it's a tenant subdomain
    if (!tenantInfo.isTenant || !tenantInfo.subdomain) {
      return;
    }

    // Wait for institutions to load before validating
    if (isLoading || institutions.length === 0) {
      return;
    }

    // Skip if we've already validated this subdomain
    if (validationAttemptedRef.current === tenantInfo.subdomain) {
      return;
    }

    // Mark this subdomain as being validated
    validationAttemptedRef.current = tenantInfo.subdomain;

    // Check if institution exists AND is active in the store
    const institution = getInstitutionBySubdomain(tenantInfo.subdomain);

    if (!institution) {
      const errorInfo = {
        searchedSubdomain: tenantInfo.subdomain?.toLowerCase(),
        availableSubdomains: institutions.map((i) => ({ subdomain: i.subdomain, name: i.name, isActive: i.is_active })),
      };
      
      setDebugInfo({
        error: `Institution with subdomain "${tenantInfo.subdomain}" not found or inactive`,
        tried: errorInfo.searchedSubdomain,
        available: errorInfo.availableSubdomains,
      });
      
      // Auto-redirect after 3 seconds
      const timeout = setTimeout(() => {
        const host = window.location.hostname;
        const port = window.location.port ? `:${window.location.port}` : '';
        const mainDomain = host.includes('localhost') || host.includes('127.0.0.1') 
          ? `${host.split('.').pop()}${port}`
          : host;
        window.location.href = `http://${mainDomain}`;
      }, 3000);
      
      return () => clearTimeout(timeout);
    }
  }, [tenantInfo.subdomain, institutions, isLoading, getInstitutionBySubdomain]);

  // Show error/debug screen if validation failed
  if (debugInfo) {
    return (
      <div className="h-screen w-screen flex items-center justify-center bg-red-50">
        <div className="max-w-md bg-white rounded-lg shadow-lg p-6 border-2 border-red-300">
          <h2 className="text-xl font-bold text-red-600 mb-4">⚠️ Tenant Validation Failed</h2>
          <div className="bg-red-50 p-4 rounded mb-4 text-sm font-mono text-red-800 break-words">
            <p className="mb-2"><strong>Error:</strong> {debugInfo.error}</p>
            {debugInfo.tried && <p className="mb-2"><strong>Searched:</strong> {debugInfo.tried}</p>}
            {debugInfo.status && <p className="mb-2"><strong>Status:</strong> {debugInfo.status}</p>}
            {debugInfo.available && (
              <div className="mt-2">
                <p><strong>Available institutions:</strong></p>
                <ul className="list-disc list-inside mt-1">
                  {debugInfo.available.map((inst: any, idx: number) => (
                    <li key={idx}>
                      {inst.subdomain} ({inst.name}) - Active: {inst.isActive ? '✅' : '❌'}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
          <p className="text-sm text-gray-600 mb-2">Redirecting to root domain in 3 seconds...</p>
          <p className="text-xs text-gray-500">Check browser console (F12) for full error logs</p>
        </div>
      </div>
    );
  }

  // Show loading state while institutions are being fetched
  if (tenantInfo.isTenant && (isLoading || institutions.length === 0)) {
    return (
      <div className="h-screen w-screen flex items-center justify-center bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-800">
        <div className="space-y-4 text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="text-slate-600 dark:text-slate-400">Loading institution...</p>
        </div>
      </div>
    );
  }

  // Render routes immediately based on synchronous detection (no flash)
  return <AppRoutesWithTenantInfo tenantInfo={tenantInfo} />;
}

interface AppRoutesProps {
  tenantInfo: ReturnType<typeof getTenantInfo>;
}

function AppRoutesWithTenantInfo({ tenantInfo }: AppRoutesProps) {
  const isAdmin = tenantInfo.isAdmin;
  const isTenant = tenantInfo.isTenant;
  const institutionName = tenantInfo.institution?.toUpperCase() || '';
  
  return (
    <>
      <Routes>
        {/* ROOT DOMAIN (localhost:5173) - Landing Page */}
        {!isAdmin && !isTenant && (
          <>
            <Route path="/" element={<LandingLayout><LandingPage /></LandingLayout>} />
            <Route path="*" element={<Navigate to="/" />} />
          </>
        )}
        
        {/* ADMIN PORTAL (admin.localhost:5173) - Platform Admin - REDESIGNED */}
        {isAdmin && (
          <>
            <Route path="/login" element={<AuthLayout><LoginPage portalType="admin" /></AuthLayout>} />
            <Route 
              path="/dashboard" 
              element={
                <ProtectedRoute>
                  <AdminLayout><SuperAdminDashboard /></AdminLayout>
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/institutions" 
              element={
                <ProtectedRoute>
                  <AdminLayout><SuperAdminInstitutions /></AdminLayout>
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/institutions/:id/users" 
              element={
                <ProtectedRoute>
                  <AdminLayout><AdminInstitutionUsers /></AdminLayout>
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/users" 
              element={
                <ProtectedRoute>
                  <AdminLayout><SuperAdminUsers /></AdminLayout>
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/settings" 
              element={
                <ProtectedRoute>
                  <AdminLayout><SuperAdminSettings /></AdminLayout>
                </ProtectedRoute>
              } 
            />

            <Route path="/" element={<Navigate to="/dashboard" />} />
            <Route path="*" element={<Navigate to="/dashboard" />} />
          </>
        )}
        
        {/* INSTITUTION PORTALS (gsu.localhost:5173, fuk.localhost:5173, etc.) */}
        {isTenant && (
          <>
            <Route
              path="/login"
              element={<AuthLayout><LoginPage portalType="institution" institutionName={institutionName} /></AuthLayout>}
            />
            <Route
              path="/dashboard"
              element={
                <ProtectedRoute>
                  <AdminLayout>
                    <InstitutionDashboard />
                  </AdminLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/users"
              element={
                <ProtectedRoute>
                  <AdminLayout>
                    <InstitutionUsers />
                  </AdminLayout>
                </ProtectedRoute>
              }
            />
            <Route path="/" element={<Navigate to="/dashboard" />} />
            <Route path="*" element={<Navigate to="/dashboard" />} />
          </>
        )}
      </Routes>
    </>
  );
}

function App() {
  const { setUser, setInitialized, user, showReAuthModal, setShowReAuthModal, showInactivityWarning } = useAuthStore();
  const { fetchInstitutions } = useInstitutionStore();

  // Initialize institutions and auth on app mount
  useEffect(() => {
    // Fetch institutions once globally
    fetchInstitutions();

    const initializeAuth = async () => {
      try {
        const token = localStorage.getItem("token");
        
        if (token) {
          // Check if token is expired on the client side first
          if (!hasValidToken()) {
            clearAuthTokens();
            setInitialized(true);
            setInitializationComplete();
            return;
          }

          // Verify token by fetching current user
          const response = await apiClient.get<any>("/auth/me");
          
          if (response.success && response.data) {
            setUser({
              id: response.data.id,
              email: response.data.email,
              firstName: response.data.firstName,
              lastName: response.data.lastName,
              role: response.data.role,
              institution: response.data.institution,
            });
          } else {
            // Token invalid, clear it
            clearAuthTokens();
          }
        }
      } catch (error) {
        console.error("[App] Auth initialization failed:", error);
        // Clear invalid token on error
        clearAuthTokens();
      } finally {
        // Auth initialization complete - signal API client to enable re-auth modal
        setInitializationComplete();
        // Mark auth store as initialized
        setInitialized(true);
      }
    };

    initializeAuth();
  }, []); // Run only once on mount

  return (
    <ThemeProvider>
      <Toaster position="top-right" richColors />
      
      {/* Modals */}
      {/* Inactivity Warning Modal - Shown at 10 minutes of inactivity */}
      <InactivityWarningModal isOpen={showInactivityWarning} />
      
      {/* Re-Authentication Modal - Shown when session expires */}
      {user && (
        <ReAuthModal
          isOpen={showReAuthModal}
          email={user.email}
          onSuccess={onReAuthSuccess}
          onCancel={() => {
            setShowReAuthModal(false);
            onReAuthFailed();
          }}
        />
      )}
      
      {/* Activity Tracking - Auto-logout after inactivity */}
      <ActivityTracking />
      
      <SidebarProvider>
        <BrowserRouter>
          <TenantValidator />
        </BrowserRouter>
      </SidebarProvider>
    </ThemeProvider>
  );
}

export default App;
