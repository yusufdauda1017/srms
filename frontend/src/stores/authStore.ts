import { create } from "zustand";

export interface User {
  id: string;
  email: string;
  firstName?: string;
  lastName?: string;
  role: "superadmin" | "admin" | "support";
  institution?: {
    id: string;
    name: string;
    subdomain: string;
  };
}

interface PendingRequest {
  resolve: (value: any) => void;
  reject: (reason?: any) => void;
}

interface AuthStore {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  isInitialized: boolean;
  error: string | null;
  
  // Re-authentication state
  showReAuthModal: boolean;
  pendingRequests: PendingRequest[];
  
  // Inactivity state
  showInactivityWarning: boolean;
  
  setUser: (user: User | null) => void;
  setLoading: (loading: boolean) => void;
  setInitialized: (initialized: boolean) => void;
  setError: (error: string | null) => void;
  setShowReAuthModal: (show: boolean) => void;
  setShowInactivityWarning: (show: boolean) => void;
  addPendingRequest: (request: PendingRequest) => void;
  clearPendingRequests: () => void;
  resolvePendingRequests: () => void;
  rejectPendingRequests: (error: any) => void;
  logout: () => void;
}

export const useAuthStore = create<AuthStore>((set, get) => ({
  user: null,
  isAuthenticated: false,
  isLoading: false,
  isInitialized: false,
  error: null,
  showReAuthModal: false,
  pendingRequests: [],
  showInactivityWarning: false,
  
  setUser: (user) =>
    set({
      user,
      isAuthenticated: !!user,
      error: null,
    }),
  setLoading: (isLoading) => set({ isLoading }),
  setInitialized: (initialized) => set({ isInitialized: initialized }),
  setError: (error) => set({ error }),
  setShowReAuthModal: (show) => set({ showReAuthModal: show }),
  setShowInactivityWarning: (show) => set({ showInactivityWarning: show }),
  addPendingRequest: (request) =>
    set((state) => ({
      pendingRequests: [...state.pendingRequests, request],
    })),
  clearPendingRequests: () => set({ pendingRequests: [] }),
  resolvePendingRequests: () => {
    const { pendingRequests } = get();
    pendingRequests.forEach((req) => req.resolve(null));
    set({ pendingRequests: [] });
  },
  rejectPendingRequests: (error) => {
    const { pendingRequests } = get();
    pendingRequests.forEach((req) => req.reject(error));
    set({ pendingRequests: [] });
  },
  logout: () => {
    localStorage.removeItem("token");
    localStorage.removeItem("tenantId");
    localStorage.removeItem("institutionSlug");
    set({ 
      user: null, 
      isAuthenticated: false, 
      error: null,
      showReAuthModal: false,
      showInactivityWarning: false,
      pendingRequests: [],
    });
  },
}));
