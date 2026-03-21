import { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { Link, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  Building2,
  Users,
  Settings,
  LogOut,
  ChevronLeft,
  ChevronRight,
  Menu,
  X,
  CreditCard,
  FileText,
  Activity,
  Database,
  Shield,
  HelpCircle,
  Lock,
  Package,
  GraduationCap,
  BookOpen,
  DollarSign,
} from 'lucide-react';
import { useAuthStore } from '@stores/authStore';
import { useSidebar } from '@contexts/SidebarContext';
import { getTenantInfo } from '@utils/tenantDetection';

interface NavItem {
  id: string;
  name: string;
  icon: any;
  href: string;
}

interface NavSection {
  label: string;
  items: NavItem[];
}

/**
 * Modern 2026 Professional Sidebar
 * Custom component with interesting design elements
 * Shows different menu items for Admin Portal vs Institution Admin Portal
 */
export function Sidebar() {
  const location = useLocation();
  const { logout, user } = useAuthStore();
  const { isCollapsed, setIsCollapsed } = useSidebar();
  const tenantInfo = getTenantInfo();
  const isInstitutionPortal = tenantInfo.isTenant;
  
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [hoveredTooltip, setHoveredTooltip] = useState<string | null>(null);
  const [hoveredToggle, setHoveredToggle] = useState(false);
  const [tooltipPos, setTooltipPos] = useState<{ top: number; left: number } | null>(null);
  const [toggleTooltipPos, setToggleTooltipPos] = useState<{ top: number; left: number } | null>(null);

  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth < 1024);
    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Institution Admin Portal - Comprehensive menu for institutional admins
  const institutionNavSections: NavSection[] = [
    {
      label: 'Main',
      items: [
        { id: 'dashboard', name: 'Dashboard', icon: LayoutDashboard, href: '/dashboard' },
      ],
    },
    {
      label: 'Academic Management',
      items: [
        { id: 'students', name: 'Students', icon: GraduationCap, href: '/students' },
        { id: 'courses', name: 'Courses', icon: BookOpen, href: '/courses' },
        { id: 'departments', name: 'Departments', icon: Building2, href: '/departments' },
      ],
    },
    {
      label: 'Enrollment & Registration',
      items: [
        { id: 'enrollment', name: 'Enrollment Periods', icon: FileText, href: '/enrollment' },
        { id: 'registration', name: 'Course Registration', icon: Package, href: '/registration' },
      ],
    },
    {
      label: 'Grades & Assessment',
      items: [
        { id: 'grades', name: 'Grade Entry', icon: FileText, href: '/grades' },
        { id: 'transcripts', name: 'Transcripts', icon: FileText, href: '/transcripts' },
        { id: 'grade-reports', name: 'Grade Reports', icon: Activity, href: '/grade-reports' },
      ],
    },
    {
      label: 'Finance & Billing',
      items: [
        { id: 'fees', name: 'Fee Management', icon: DollarSign, href: '/fees' },
        { id: 'invoices', name: 'Fee Invoices', icon: CreditCard, href: '/invoices' },
        { id: 'payments', name: 'Payments', icon: DollarSign, href: '/payments' },
        { id: 'billing', name: 'Billing & Revenue', icon: CreditCard, href: '/billing' },
      ],
    },
    {
      label: 'Administration',
      items: [
        { id: 'users', name: 'Users & Roles', icon: Users, href: '/users' },
        { id: 'institution', name: 'Institution Info', icon: Building2, href: '/institution' },
        { id: 'settings', name: 'Settings', icon: Settings, href: '/settings' },
      ],
    },
    {
      label: 'Compliance & Monitoring',
      items: [
        { id: 'audit', name: 'Audit Logs', icon: FileText, href: '/audit-logs' },
        { id: 'activity', name: 'Activity Monitor', icon: Activity, href: '/activity' },
      ],
    },
  ];

  // Platform Admin Portal - Full menu
  const adminNavSections: NavSection[] = [
    {
      label: 'Main',
      items: [
        { id: 'dashboard', name: 'Dashboard', icon: LayoutDashboard, href: '/dashboard' },
        { id: 'institutions', name: 'Institutions', icon: Building2, href: '/institutions' },
      ],
    },
    {
      label: 'Management',
      items: [
        { id: 'subscriptions', name: 'Subscriptions', icon: Package, href: '/subscriptions' },
        { id: 'users', name: 'Users', icon: Users, href: '/users' },
      ],
    },
    {
      label: 'Finance',
      items: [
        { id: 'billing', name: 'Billing', icon: CreditCard, href: '/billing' },
      ],
    },
    {
      label: 'System',
      items: [
        { id: 'audit', name: 'Audit Logs', icon: FileText, href: '/audit' },
        { id: 'monitoring', name: 'Monitoring', icon: Activity, href: '/monitoring' },
        { id: 'database', name: 'Database', icon: Database, href: '/database' },
        { id: 'security', name: 'Security', icon: Shield, href: '/security' },
      ],
    },
    {
      label: 'Configuration',
      items: [
        { id: 'permissions', name: 'Permissions', icon: Lock, href: '/permissions' },
        { id: 'settings', name: 'Settings', icon: Settings, href: '/settings' },
      ],
    },
    {
      label: 'Support',
      items: [
        { id: 'support', name: 'Support', icon: HelpCircle, href: '/support' },
      ],
    },
  ];

  // Use appropriate nav sections based on portal type
  const navSections: NavSection[] = isInstitutionPortal ? institutionNavSections : adminNavSections;

  const isActive = (href: string) => location.pathname === href;

  const handleNavItemHover = (e: React.MouseEvent<HTMLDivElement>, itemId: string) => {
    if (isCollapsed && !isMobile) {
      const rect = e.currentTarget.getBoundingClientRect();
      setTooltipPos({
        top: rect.top + rect.height / 2,
        left: rect.right + 8,
      });
      setHoveredTooltip(itemId);
    }
  };

  const handleNavItemLeave = () => {
    setTooltipPos(null);
    setHoveredTooltip(null);
  };

  const NavItem = ({ item }: { item: NavItem }) => {
    const Icon = item.icon;
    const active = isActive(item.href);

    return (
      <div 
        onMouseEnter={(e) => handleNavItemHover(e, item.id)}
        onMouseLeave={handleNavItemLeave}
        className="relative"
      >
        <Link
          to={item.href}
          onClick={() => isMobile && setIsMobileOpen(false)}
          className={`flex items-center gap-2 px-3 py-2.5 rounded-lg transition-all duration-200 border-l-4 ${
            active
              ? 'bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400 border-l-blue-600 shadow-md'
              : 'text-gray-600 dark:text-gray-400 border-l-transparent hover:bg-gray-50 dark:hover:bg-gray-800/40 hover:text-gray-900 dark:hover:text-gray-200'
          }`}
        >
          {/* Icon Container */}
          <div className={`flex items-center justify-center transition-all duration-200 flex-shrink-0 ${
            isCollapsed && !isMobile ? 'w-8 h-8' : 'w-9 h-9 rounded-lg'
          } ${
            active 
              ? 'bg-blue-100 dark:bg-blue-800/40 text-blue-600 dark:text-blue-400' 
              : 'bg-gray-100 dark:bg-gray-800/40 hover:bg-gray-200 dark:hover:bg-gray-700/50'
          }`}>
            <Icon size={18} />
          </div>

          {/* Text */}
          {(!isCollapsed || isMobile) && (
            <span className="text-sm font-semibold truncate">{item.name}</span>
          )}
        </Link>

        {/* Tooltip - Portal */}
        {isCollapsed && !isMobile && hoveredTooltip === item.id && tooltipPos && createPortal(
          <div 
            className="fixed bg-gradient-to-r from-blue-600 to-blue-500 dark:from-blue-700 dark:to-blue-600 text-white text-sm px-3 py-2 rounded-lg shadow-xl pointer-events-none z-50 font-semibold animate-in fade-in duration-200 backdrop-blur-sm border border-blue-400/30"
            style={{
              top: `${tooltipPos.top}px`,
              left: `${tooltipPos.left}px`,
              transform: 'translateY(-50%)',
            }}
          >
            {item.name}
            <div className="absolute right-full top-1/2 -translate-y-1/2 -mr-1 border-4 border-transparent border-r-blue-600 dark:border-r-blue-700" />
          </div>,
          document.body
        )}
      </div>
    );
  };

  // Mobile sidebar
  if (isMobile) {
    return (
      <>
        {/* Mobile Toggle Button - Bottom Right Fixed */}
        <button
          onClick={() => setIsMobileOpen(!isMobileOpen)}
          className="fixed bottom-6 right-6 z-50 lg:hidden p-3 rounded-full bg-blue-600 text-white hover:bg-blue-700 shadow-lg hover:shadow-xl transition-all hover:scale-110"
        >
          {isMobileOpen ? <X size={24} /> : <Menu size={24} />}
        </button>

        {/* Mobile Overlay */}
        {isMobileOpen && (
          <div
            className="fixed inset-0 bg-black/40 z-40 lg:hidden"
            onClick={() => setIsMobileOpen(false)}
          />
        )}

        {/* Mobile Sidebar - Starts below header */}
        <aside
          className={`fixed left-0 top-16 z-40 w-60 h-[calc(100vh-4rem)] bg-white dark:bg-gray-900 border-r border-gray-200 dark:border-gray-800 transition-transform duration-300 flex flex-col ${
            isMobileOpen ? 'translate-x-0' : '-translate-x-full'
          }`}
        >
          {/* Navigation */}
          <nav className="flex-1 overflow-y-auto px-2 py-4 space-y-4">
            {navSections.map((section) => (
              <div key={section.label}>
                <h3 className="px-3 py-2 text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wide">
                  {section.label}
                </h3>
                <div className="space-y-1">
                  {section.items.map((item) => (
                    <NavItem key={item.id} item={item} />
                  ))}
                </div>
              </div>
            ))}
          </nav>

          {/* Footer - User Profile & Logout */}
          <div className="border-t border-gray-200 dark:border-gray-800 p-4 space-y-3 bg-gray-50/50 dark:bg-gray-800/30">
            {/* User Profile */}
            <div className="flex items-center gap-3 px-3 py-2.5 rounded-lg bg-blue-50 dark:bg-gray-800">
              <div className="w-9 h-9 rounded-full bg-gradient-to-br from-blue-600 to-blue-500 text-white flex items-center justify-center text-sm font-bold flex-shrink-0">
                {user?.email?.charAt(0).toUpperCase() || 'A'}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-xs font-semibold text-gray-900 dark:text-white truncate">
                  {user?.email?.split('@')[0] || 'Admin'}
                </p>
                <p className="text-xs text-gray-500 dark:text-gray-400">Super Admin</p>
              </div>
            </div>

            {/* Logout Button */}
            <button
              onClick={logout}
              className="w-full flex items-center gap-3 px-4 py-3 mx-1 rounded-lg text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 transition-all duration-200 border-l-4 border-l-transparent hover:border-l-red-600"
            >
              <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-red-100 dark:bg-red-900/20 group-hover:bg-red-200 dark:group-hover:bg-red-800/30 transition-all">
                <LogOut size={20} />
              </div>
              <span className="font-semibold text-sm">Logout</span>
            </button>
          </div>
        </aside>
      </>
    );
  }

  // Desktop sidebar
  return (
    <aside
      className={`hidden lg:flex fixed left-0 top-16 z-40 flex-col bg-white dark:bg-gray-900 border-r border-gray-200 dark:border-gray-800 transition-all duration-300 h-[calc(100vh-4rem)] ${
        isCollapsed ? 'w-20' : 'w-60'
      }`}
    >
      {/* Collapse Toggle Button */}
      <div className="h-12 border-b border-gray-200 dark:border-gray-800 flex items-center justify-between px-3 bg-gradient-to-r from-blue-50 to-blue-50/50 dark:from-gray-800 dark:to-gray-800/50">
        {!isCollapsed && <span className="text-xs font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wide">Menu</span>}
        <button
          onClick={() => setIsCollapsed(!isCollapsed)}
          onMouseEnter={(e) => {
            if (isCollapsed) {
              const rect = e.currentTarget.getBoundingClientRect();
              setToggleTooltipPos({
                top: rect.top + rect.height / 2,
                left: rect.right + 8,
              });
              setHoveredToggle(true);
            }
          }}
          onMouseLeave={() => {
            setToggleTooltipPos(null);
            setHoveredToggle(false);
          }}
          className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors text-gray-600 dark:text-gray-400 ml-auto relative"
        >
          {isCollapsed ? <ChevronRight size={18} /> : <ChevronLeft size={18} />}
        </button>

        {/* Toggle Tooltip */}
        {isCollapsed && hoveredToggle && toggleTooltipPos && createPortal(
          <div 
            className="fixed bg-gradient-to-r from-green-600 to-green-500 dark:from-green-700 dark:to-green-600 text-white text-sm px-3 py-2 rounded-lg shadow-xl pointer-events-none z-50 font-semibold animate-in fade-in duration-200 backdrop-blur-sm border border-green-400/30"
            style={{
              top: `${toggleTooltipPos.top}px`,
              left: `${toggleTooltipPos.left}px`,
              transform: 'translateY(-50%)',
            }}
          >
            Expand Menu
            <div className="absolute right-full top-1/2 -translate-y-1/2 -mr-1 border-4 border-transparent border-r-green-600 dark:border-r-green-700" />
          </div>,
          document.body
        )}
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto px-2 py-4 space-y-4">
        {navSections.map((section) => (
          <div key={section.label}>
            {!isCollapsed && (
              <h3 className="px-3 py-2 text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wide">
                {section.label}
              </h3>
            )}
            <div className="space-y-1">
              {section.items.map((item) => (
                <NavItem key={item.id} item={item} />
              ))}
            </div>
          </div>
        ))}
      </nav>

      {/* Footer - User Profile & Logout */}
      <div className="border-t border-gray-200 dark:border-gray-800 p-4 space-y-3 bg-gray-50/50 dark:bg-gray-800/30">
        {/* User Profile */}
        {!isCollapsed && (
          <div className="px-3 py-2.5 rounded-lg bg-blue-50 dark:bg-gray-800">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-full bg-gradient-to-br from-blue-600 to-blue-500 text-white flex items-center justify-center text-sm font-bold flex-shrink-0">
                {user?.email?.charAt(0).toUpperCase() || 'A'}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-xs font-semibold text-gray-900 dark:text-white truncate">
                  {user?.firstName && user?.lastName 
                    ? `${user.firstName} ${user.lastName}` 
                    : user?.email?.split('@')[0] || 'User'}
                </p>
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  {user?.role || 'Administrator'}
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Logout Button */}
        <button
          onClick={logout}
          onMouseEnter={(e) => {
            if (isCollapsed) {
              const rect = e.currentTarget.getBoundingClientRect();
              setTooltipPos({
                top: rect.top + rect.height / 2,
                left: rect.right + 8,
              });
              setHoveredTooltip('logout');
            }
          }}
          onMouseLeave={() => {
            setTooltipPos(null);
            setHoveredTooltip(null);
          }}
          className={`w-full flex items-center gap-3 px-4 py-3 mx-1 rounded-lg text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 transition-all duration-200 border-l-4 border-l-transparent hover:border-l-red-600 ${
            isCollapsed ? 'justify-center' : ''
          }`}
        >
          <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-red-100 dark:bg-red-900/20 group-hover:bg-red-200 dark:group-hover:bg-red-800/30 transition-all">
            <LogOut size={20} />
          </div>
          {!isCollapsed && <span className="font-semibold text-sm">Logout</span>}
        </button>

        {/* Logout Tooltip */}
        {isCollapsed && hoveredTooltip === 'logout' && tooltipPos && createPortal(
          <div 
            className="fixed bg-gradient-to-r from-red-600 to-red-500 dark:from-red-700 dark:to-red-600 text-white text-sm px-3 py-2 rounded-lg shadow-xl pointer-events-none z-50 font-semibold animate-in fade-in duration-200 backdrop-blur-sm border border-red-400/30"
            style={{
              top: `${tooltipPos.top}px`,
              left: `${tooltipPos.left}px`,
              transform: 'translateY(-50%)',
            }}
          >
            Logout
            <div className="absolute right-full top-1/2 -translate-y-1/2 -mr-1 border-4 border-transparent border-r-red-600 dark:border-r-red-700" />
          </div>,
          document.body
        )}
      </div>
    </aside>
  );
}
