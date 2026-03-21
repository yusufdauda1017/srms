import { create } from 'zustand';
import { apiClient } from '@services/apiClient';

export interface Institution {
  id: string;
  name: string;
  subdomain: string;
  slug: string;
  description: string | null;
  logo_url: string | null;
  color_primary: string;
  color_secondary: string | null;
  website_url: string | null;
  email: string;
  phone: string;
  country: string;
  state: string;
  city: string;
  address: string;
  institution_type: string;
  established_year: string | null;
  subscription_id: string | null;
  subscription_start_date: string;
  subscription_end_date: string | null;
  subscription_status: string;
  tenant_db_host: string;
  tenant_db_port: number;
  tenant_db_name: string;
  tenant_db_user: string;
  tenant_db_password: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

interface InstitutionStore {
  institutions: Institution[];
  isLoading: boolean;
  error: string | null;
  fetchInstitutions: () => Promise<void>;
  getInstitutionBySubdomain: (subdomain: string) => Institution | undefined;
}

export const useInstitutionStore = create<InstitutionStore>((set, get) => ({
  institutions: [],
  isLoading: false,
  error: null,

  fetchInstitutions: async () => {
    // Prevent multiple fetches in progress
    const state = get();
    if (state.isLoading || state.institutions.length > 0) {
      return;
    }

    set({ isLoading: true, error: null });

    try {
      const response = await apiClient.get(`/institutions`);

      if (response.success && response.data) {
        const institutions = Array.isArray(response.data) ? response.data : [];
        set({ institutions, isLoading: false });
      } else {
        set({ 
          error: 'Failed to fetch institutions', 
          isLoading: false 
        });
      }
    } catch (error: any) {
      set({ 
        error: error.message || 'Failed to fetch institutions',
        isLoading: false 
      });
    }
  },

  getInstitutionBySubdomain: (subdomain: string) => {
    const state = get();
    return state.institutions.find(
      (inst) =>
        inst.subdomain?.toLowerCase() === subdomain?.toLowerCase() &&
        inst.is_active === true
    );
  },
}));
