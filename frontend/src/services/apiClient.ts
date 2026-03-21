import axios, { AxiosInstance, AxiosError, AxiosResponse } from "axios";
import { useAuthStore } from "@stores/authStore";

export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
  count?: number;
  statusCode?: number;
}

// Queue for requests that need to be retried after re-auth
let isReAuthInProgress = false;
let failedQueue: Array<{
  resolve: (value: any) => void;
  reject: (reason?: any) => void;
}> = [];

const processQueue = (error: AxiosError | null) => {
  failedQueue.forEach((prom) => {
    if (error) {
      prom.reject(error);
    } else {
      prom.resolve(null);
    }
  });

  failedQueue = [];
};

/**
 * Trigger re-authentication modal
 * Called when JWT token expires (401 error)
 */
export const triggerReAuth = () => {
  const { user, setShowReAuthModal } = useAuthStore.getState();
  if (user) {
    setShowReAuthModal(true);
  }
};

/**
 * Called when re-authentication succeeds
 * Retries all queued requests
 */
export const onReAuthSuccess = () => {
  const { setShowReAuthModal, setShowInactivityWarning } = useAuthStore.getState();
  setShowReAuthModal(false);
  setShowInactivityWarning(false);
  isReAuthInProgress = false;
  processQueue(null);
};

/**
 * Called when re-authentication fails
 */
export const onReAuthFailed = () => {
  const { logout, setShowReAuthModal } = useAuthStore.getState();
  setShowReAuthModal(false);
  isReAuthInProgress = false;
  const error = new Error("Re-authentication failed");
  processQueue(error as AxiosError);
  logout();
};

// Track if we're in the initialization phase
let isInitializing = true;
export const setInitializationComplete = () => {
  isInitializing = false;
};

class ApiClient {
  private client: AxiosInstance;

  constructor(baseURL: string = import.meta.env.VITE_API_URL || "http://localhost:3000/api") {
    console.log(`[ApiClient] Initializing with baseURL: ${baseURL}`);
    this.client = axios.create({
      baseURL,
      headers: {
        "Content-Type": "application/json",
      },
    });

    // Add tenant context header and auth token if available
    this.client.interceptors.request.use((config) => {
      const tenantId = localStorage.getItem("tenantId");
      const token = localStorage.getItem("token");

      if (tenantId) {
        config.headers["X-Tenant-ID"] = tenantId;
      }

      // Extract subdomain from current hostname and send it to backend
      // This helps backend detect tenant/portal even when proxy changes the Host header
      const hostname = typeof window !== "undefined" ? window.location.hostname : "";
      const subdomain = hostname.split(".")[0]; // e.g., "gsu" from "gsu.localhost" or "admin" from "admin.localhost"
      
      if (subdomain === "admin") {
        // Admin portal
        config.headers["X-Admin-Portal"] = "true";
      } else if (subdomain && subdomain !== "localhost") {
        // Institution tenant portal
        config.headers["X-Tenant-Subdomain"] = subdomain;
      }

      if (token) {
        config.headers["Authorization"] = `Bearer ${token}`;
      }

      console.log(`[API] ${config.method?.toUpperCase()} ${config.baseURL}${config.url}`, {
        data: config.data,
        headers: config.headers,
      });

      return config;
    });

    // Handle responses and errors
    this.client.interceptors.response.use(
      (response) => {
        console.log(`[API] Response:`, response.data);
        return response;
      },
      (error: AxiosError) => {
        const originalRequest = error.config as any;
        const url = originalRequest?.url || "";

        console.error(`[API] Error:`, error.response?.data || error.message);

        // Handle 401 Unauthorized
        if (error.response?.status === 401) {
          // Debug info about why modal might/might not show
          const conditions = {
            status401: true,
            notOnLoginPage: !window.location.pathname.includes("/login"),
            notInitializing: !isInitializing,
            notAuthMe: !url.includes("/auth/me"),
            notAuthLogin: !url.includes("/auth/login"),
            hasUser: !!useAuthStore.getState().user,
          };

          console.debug("[ReAuth] 401 Conditions:", {
            ...conditions,
            url,
            pathname: window.location.pathname,
            initializingFlag: isInitializing,
          });

          if (
            error.response?.status === 401 &&
            !window.location.pathname.includes("/login") &&
            !isInitializing && // Skip re-auth during app initialization
            !url.includes("/auth/me") && // Skip re-auth for token verification endpoint
            !url.includes("/auth/login") && // Skip re-auth for login endpoint
            useAuthStore.getState().user // User must be authenticated
          ) {
            console.log("[ReAuth] ✨ All conditions met - showing re-auth modal");

            // If re-auth is not already in progress
            if (!isReAuthInProgress) {
              isReAuthInProgress = true;
              // Trigger re-authentication modal
              triggerReAuth();
            }

            // Queue the failed request to be retried after re-auth
            return new Promise((resolve, reject) => {
              failedQueue.push({
                resolve,
                reject,
              });
            }).then(() => {
              // Retry the original request with the new token
              console.log("[ReAuth] ↻ Retrying queued request:", url);
              return this.client(originalRequest);
            });
          } else {
            console.debug("[ReAuth] ❌ Conditions not met - returning error", {
              missingConditions: Object.entries(conditions)
                .filter(([_, value]) => !value)
                .map(([key]) => key),
            });
          }
        }

        return Promise.reject(error);
      }
    );
  }

  async get<T>(url: string): Promise<ApiResponse<T>> {
    const response = await this.client.get<ApiResponse<T>>(url);
    return response.data;
  }

  async post<T>(url: string, data?: any): Promise<ApiResponse<T>> {
    const response = await this.client.post<ApiResponse<T>>(url, data);
    return response.data;
  }

  async put<T>(url: string, data?: any): Promise<ApiResponse<T>> {
    const response = await this.client.put<ApiResponse<T>>(url, data);
    return response.data;
  }

  async delete<T>(url: string): Promise<ApiResponse<T>> {
    const response = await this.client.delete<ApiResponse<T>>(url);
    return response.data;
  }
}

export const apiClient = new ApiClient();
