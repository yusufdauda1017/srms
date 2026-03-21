import { Moon, Sun, Bell, LogOut, Settings, User } from 'lucide-react';
import { useTheme } from './ThemeProvider';
import { useAuthStore } from '@stores/authStore';
import { getTenantInfo } from '@utils/tenantDetection';
import { apiClient } from '@services/apiClient';
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

interface Institution {
  id: string;
  name: string;
  logo_url?: string;
  color_primary?: string;
  color_secondary?: string;
  subdomain?: string;
}

/**
 * Header Component - Top navigation bar for both admin and institution portals
 * Features: Portal-aware branding, theme toggle, notifications, user profile dropdown
 */
export function Header() {
  const { theme, setTheme } = useTheme();
  const { user, logout } = useAuthStore();
  const navigate = useNavigate();
  const tenantInfo = getTenantInfo();
  const [profileOpen, setProfileOpen] = useState(false);
  const [institution, setInstitution] = useState<Institution | null>(null);
  const [loading, setLoading] = useState(true);
  const [logoUrl, setLogoUrl] = useState<string | null>(null);

  const isInstitutionPortal = tenantInfo.isTenant;

  // Fetch institution details from API if in institution portal
  useEffect(() => {
    if (!isInstitutionPortal || !tenantInfo.subdomain) {
      setLoading(false);
      return;
    }

    const fetchInstitution = async () => {
      try {
        const response = await apiClient.get('/institutions');
        if (response.success && Array.isArray(response.data)) {
          const inst = response.data.find(
            (i: any) => i.subdomain?.toLowerCase() === tenantInfo.subdomain?.toLowerCase()
          );
          if (inst) {
            setInstitution(inst);
            
            // Set logo URL - static files are served from public folder, use base URL without /api
            if (inst.logo_url) {
              // Remove /api suffix if present to get the base URL
              const baseUrl = (import.meta.env.VITE_API_URL || 'http://localhost:3000').replace('/api', '');
              const logoUrl = `${baseUrl}${inst.logo_url}`;
              console.log('[Header] Institution:', inst.name);
              console.log('[Header] Logo URL from DB:', inst.logo_url);
              console.log('[Header] Base URL:', baseUrl);
              console.log('[Header] Final Logo URL:', logoUrl);
              setLogoUrl(logoUrl);
            }
          }
        }
      } catch (error) {
        console.error('Error fetching institution details:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchInstitution();
  }, [isInstitutionPortal, tenantInfo.subdomain]);

  const handleLogout = () => {
    logout();
    setProfileOpen(false);
    navigate('/login');
  };

  const handleSettings = () => {
    navigate('/settings');
    setProfileOpen(false);
  };

  const handleProfile = () => {
    navigate('/profile');
    setProfileOpen(false);
  };

  // Get user display name
  const getUserDisplayName = () => {
    if (user?.firstName && user?.lastName) {
      return `${user.firstName} ${user.lastName}`;
    }
    return user?.email || 'User';
  };

  // Get user role display
  const getUserRole = () => {
    if (isInstitutionPortal) {
      return user?.role || 'Administrator';
    }
    return 'Super Admin';
  };

  return (
    <header className="border-b border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 h-16 flex items-center justify-between px-6 sticky top-0 z-40">
      {/* Left Section - Logo/Branding */}
      <div className="flex items-center gap-3">
        {isInstitutionPortal && logoUrl ? (
          // Institution Portal - Show institution logo
          <img
            src={logoUrl}
            alt={institution?.name}
            className="w-10 h-10 rounded-lg object-cover"
            onLoad={() => console.log('[Header] Image loaded:', logoUrl)}
            onError={(e) => {
              console.error('[Header] Image failed to load:', logoUrl);
              console.error('[Header] Error event:', e);
            }}
          />
        ) : isInstitutionPortal && institution?.logo_url ? (
          // Institution Portal - Loading placeholder
          <div className="w-10 h-10 rounded-lg bg-gray-200 dark:bg-gray-700 animate-pulse" />
        ) : isInstitutionPortal ? (
          // Institution Portal - Placeholder with primary color
          <div
            className="w-10 h-10 rounded-lg flex items-center justify-center shadow-lg text-white font-bold text-lg"
            style={{
              backgroundColor: institution?.color_primary || '#7c3aed', // Default purple if no color set
            }}
          >
            {institution?.name?.charAt(0).toUpperCase() || 'I'}
          </div>
        ) : (
          // Admin Portal - Default logo
          <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-blue-600 to-blue-500 dark:from-blue-500 dark:to-blue-600 flex items-center justify-center shadow-lg">
            <span className="text-white font-bold text-lg">S</span>
          </div>
        )}

        <div className="hidden sm:block">
          {isInstitutionPortal ? (
            // Institution Portal Header
            <>
              <h1 className="text-lg font-bold text-gray-900 dark:text-white">
                {institution?.name || 'Institution'}
              </h1>
              <p className="text-xs text-gray-500 dark:text-gray-400">
                {user?.role || 'Administrator'}
              </p>
            </>
          ) : (
            // Admin Portal Header
            <>
              <h1 className="text-lg font-bold text-gray-900 dark:text-white">SRMS</h1>
              <p className="text-xs text-gray-500 dark:text-gray-400">Super Admin Portal</p>
            </>
          )}
        </div>
      </div>

      {/* Right Section - Controls */}
      <div className="flex items-center gap-2 sm:gap-4">
        {/* Notifications */}
        <button
          className="relative p-2 text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors"
          title="Notifications"
        >
          <Bell size={20} />
          <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full"></span>
        </button>

        {/* Theme Toggle */}
        <button
          onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
          className="p-2 text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors"
          title={theme === 'dark' ? 'Light Mode' : 'Dark Mode'}
        >
          {theme === 'dark' ? <Sun size={20} /> : <Moon size={20} />}
        </button>

        {/* Profile Dropdown */}
        <div className="relative ml-2 pl-2 border-l border-gray-200 dark:border-gray-700">
          <button
            onClick={() => setProfileOpen(!profileOpen)}
            className="flex items-center gap-3 px-3 py-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors group"
          >
            <div className="relative">
              <div className="w-9 h-9 rounded-full bg-gradient-to-br from-blue-600 to-blue-500 flex items-center justify-center text-white text-sm font-semibold shadow">
                {user?.email?.charAt(0).toUpperCase() || 'A'}
              </div>
              <div className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-green-500 rounded-full border-2 border-white dark:border-gray-900"></div>
            </div>
            <div className="hidden sm:block text-left">
              <p className="text-sm font-semibold text-gray-900 dark:text-white">
                {getUserDisplayName()}
              </p>
              <p className="text-xs text-gray-500 dark:text-gray-400">{getUserRole()}</p>
            </div>
          </button>

          {/* Profile Dropdown Menu - Redesigned */}
          {profileOpen && (
            <div className="absolute right-0 mt-3 w-80 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl shadow-xl z-50 overflow-hidden">
              {/* Header Section */}
              <div className="px-3 py-2.5 border-b border-gray-100 dark:border-gray-700 bg-gray-50 dark:bg-gray-700/50">
                <div className="flex items-center gap-2 mb-1">
                  <div className="w-9 h-9 rounded-full bg-gradient-to-br from-blue-600 to-blue-500 flex items-center justify-center text-white text-xs font-semibold shadow">
                    {user?.email?.charAt(0).toUpperCase() || 'A'}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-semibold text-gray-900 dark:text-white truncate">
                      {getUserDisplayName()}
                    </p>
                    <p className="text-xs text-gray-500 dark:text-gray-400 truncate">
                      {user?.email || 'user@srms.local'}
                    </p>
                  </div>
                </div>
              </div>

              {/* Menu Items */}
              <div className="py-1.5">
                {/* Profile */}
                <button
                  onClick={handleProfile}
                  className="w-full flex items-center gap-2.5 px-3 py-2 text-gray-700 dark:text-gray-300 hover:bg-blue-50 dark:hover:bg-blue-900/20 transition-colors group"
                >
                  <User size={16} className="text-gray-500 dark:text-gray-400 group-hover:text-blue-600 dark:group-hover:text-blue-400 flex-shrink-0" />
                  <div className="flex-1 text-left min-w-0">
                    <span className="text-xs font-medium">Profile</span>
                    <p className="text-xs text-gray-500 dark:text-gray-400">Manage account</p>
                  </div>
                </button>

                {/* Settings */}
                <button
                  onClick={handleSettings}
                  className="w-full flex items-center gap-2.5 px-3 py-2 text-gray-700 dark:text-gray-300 hover:bg-blue-50 dark:hover:bg-blue-900/20 transition-colors group"
                >
                  <Settings size={16} className="text-gray-500 dark:text-gray-400 group-hover:text-blue-600 dark:group-hover:text-blue-400 flex-shrink-0" />
                  <div className="flex-1 text-left min-w-0">
                    <span className="text-xs font-medium">Settings</span>
                    <p className="text-xs text-gray-500 dark:text-gray-400">System preferences</p>
                  </div>
                </button>

                {/* Divider */}
                <div className="my-1 border-t border-gray-100 dark:border-gray-700"></div>

                {/* Logout */}
                <button
                  onClick={handleLogout}
                  className="w-full flex items-center gap-2.5 px-3 py-2 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors group"
                >
                  <LogOut size={16} className="text-red-500 dark:text-red-400 group-hover:text-red-600 dark:group-hover:text-red-300 flex-shrink-0" />
                  <div className="flex-1 text-left min-w-0">
                    <span className="text-xs font-medium">Logout</span>
                    <p className="text-xs text-red-500 dark:text-red-500">Sign out</p>
                  </div>
                </button>
              </div>
            </div>
          )}

          {/* Overlay to close dropdown */}
          {profileOpen && (
            <div
              className="fixed inset-0 z-40"
              onClick={() => setProfileOpen(false)}
            />
          )}
        </div>
      </div>
    </header>
  );
}
