import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAuthStore } from "@stores/authStore";
import { apiClient } from "@services/apiClient";
import { Users, Building2, TrendingUp, Dot, ArrowUpRight, Settings, HelpCircle, Shield, BarChart3 } from "lucide-react";
import { toast } from "sonner";

interface Institution {
  id: string;
  name: string;
  subdomain: string;
  email: string;
  is_active: boolean;
  created_at: string;
}

interface ActivityLog {
  id: string;
  action: string;
  timestamp: string;
  user: string;
}

/**
 * SuperAdminDashboard - Modern 2026 dashboard with overview sections
 */
export function SuperAdminDashboard() {
  const { user } = useAuthStore();
  const [institutions, setInstitutions] = useState<Institution[]>([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    totalInstitutions: 0,
    activeInstitutions: 0,
    totalUsers: 0,
    activeUsers: 0,
    subscriptions: 0,
  });
  const [recentActivity, setRecentActivity] = useState<ActivityLog[]>([]);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const response = await apiClient.get<Institution[]>("/institutions");
      
      if (response.success && response.data) {
        setInstitutions(response.data);
        
        // Calculate statistics
        const active = response.data.filter((i) => i.is_active).length;
        setStats({
          totalInstitutions: response.data.length,
          activeInstitutions: active,
          totalUsers: 209,
          activeUsers: 145,
          subscriptions: active,
        });

        // Mock recent activity
        setRecentActivity([
          { id: "1", action: "Institution created", timestamp: "2 hours ago", user: "System Admin" },
          { id: "2", action: "User account activated", timestamp: "5 hours ago", user: "Institution Admin" },
          { id: "3", action: "Database backup completed", timestamp: "1 day ago", user: "System" },
        ]);
      }
    } catch (err: any) {
      toast.error("Failed to load dashboard data");
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600 dark:text-gray-400">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Welcome Header */}
      <div className="bg-gradient-to-r from-blue-600/10 to-purple-600/10 dark:from-blue-900/30 dark:to-purple-900/30 rounded-2xl p-8 border border-blue-200/50 dark:border-blue-900/50 backdrop-blur-sm">
        <h1 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white mb-2">
          Welcome back, {user?.firstName} 👋
        </h1>
        <p className="text-gray-600 dark:text-gray-400 text-lg">
          Here's your system overview and recent activity
        </p>
      </div>

      {/* Quick Statistics - 3 Cards */}
      <section className="space-y-4">
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Quick Statistics</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Card 1: Institutions */}
          <div className="bg-white dark:bg-gray-800/50 border border-gray-200/80 dark:border-gray-700/50 rounded-xl p-6 backdrop-blur-sm hover:shadow-lg dark:hover:shadow-2xl transition-all duration-300 hover:border-blue-300 dark:hover:border-blue-700/50">
            <div className="flex items-center justify-between mb-6">
              <div>
                <p className="text-sm font-medium text-gray-600 dark:text-gray-400 mb-1">
                  Total Institutions
                </p>
                <p className="text-4xl font-bold text-gray-900 dark:text-white">
                  {stats.totalInstitutions}
                </p>
              </div>
              <div className="w-14 h-14 rounded-lg bg-gradient-to-br from-blue-500/20 to-blue-600/20 dark:from-blue-500/30 dark:to-blue-600/30 flex items-center justify-center">
                <Building2 className="text-blue-600 dark:text-blue-400" size={28} />
              </div>
            </div>
            <div className="flex items-center gap-1">
              <span className="text-sm font-medium text-green-600 dark:text-green-400">
                {stats.activeInstitutions} Active
              </span>
              <span className="text-gray-400 text-sm">•</span>
              <span className="text-sm text-gray-600 dark:text-gray-400">
                ({Math.round((stats.activeInstitutions / stats.totalInstitutions) * 100)}% active)
              </span>
            </div>
          </div>

          {/* Card 2: Users */}
          <div className="bg-white dark:bg-gray-800/50 border border-gray-200/80 dark:border-gray-700/50 rounded-xl p-6 backdrop-blur-sm hover:shadow-lg dark:hover:shadow-2xl transition-all duration-300 hover:border-purple-300 dark:hover:border-purple-700/50">
            <div className="flex items-center justify-between mb-6">
              <div>
                <p className="text-sm font-medium text-gray-600 dark:text-gray-400 mb-1">
                  Total Users
                </p>
                <p className="text-4xl font-bold text-gray-900 dark:text-white">
                  {stats.totalUsers}
                </p>
              </div>
              <div className="w-14 h-14 rounded-lg bg-gradient-to-br from-purple-500/20 to-purple-600/20 dark:from-purple-500/30 dark:to-purple-600/30 flex items-center justify-center">
                <Users className="text-purple-600 dark:text-purple-400" size={28} />
              </div>
            </div>
            <div className="flex items-center gap-2">
              <div className="flex-1">
                <p className="text-xs text-gray-600 dark:text-gray-400 mb-1">Active Users</p>
                <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                  <div 
                    className="bg-gradient-to-r from-purple-500 to-purple-600 h-2 rounded-full" 
                    style={{ width: `${(stats.activeUsers / stats.totalUsers) * 100}%` }}
                  ></div>
                </div>
              </div>
              <span className="text-sm font-semibold text-purple-600 dark:text-purple-400">
                {stats.activeUsers}
              </span>
            </div>
          </div>

          {/* Card 3: Subscriptions */}
          <div className="bg-white dark:bg-gray-800/50 border border-gray-200/80 dark:border-gray-700/50 rounded-xl p-6 backdrop-blur-sm hover:shadow-lg dark:hover:shadow-2xl transition-all duration-300 hover:border-emerald-300 dark:hover:border-emerald-700/50">
            <div className="flex items-center justify-between mb-6">
              <div>
                <p className="text-sm font-medium text-gray-600 dark:text-gray-400 mb-1">
                  Active Subscriptions
                </p>
                <p className="text-4xl font-bold text-gray-900 dark:text-white">
                  {stats.subscriptions}
                </p>
              </div>
              <div className="w-14 h-14 rounded-lg bg-gradient-to-br from-emerald-500/20 to-emerald-600/20 dark:from-emerald-500/30 dark:to-emerald-600/30 flex items-center justify-center">
                <TrendingUp className="text-emerald-600 dark:text-emerald-400" size={28} />
              </div>
            </div>
            <div className="flex items-center gap-1 text-sm text-emerald-600 dark:text-emerald-400">
              <ArrowUpRight size={16} />
              <span className="font-medium">100% coverage</span>
            </div>
          </div>
        </div>
      </section>

      {/* System Health Status */}
      <section className="space-y-4">
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white">System Health Status</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Database Status */}
          <div className="bg-white dark:bg-gray-800/50 border border-gray-200/80 dark:border-gray-700/50 rounded-xl p-6 backdrop-blur-sm">
            <div className="flex items-start justify-between mb-4">
              <div>
                <h3 className="font-semibold text-gray-900 dark:text-white mb-1">Database</h3>
                <p className="text-sm text-gray-600 dark:text-gray-400">Platform Database</p>
              </div>
              <div className="flex items-center gap-2">
                <Dot className="text-green-500" size={20} fill="currentColor" />
                <span className="inline-flex items-center rounded-full bg-green-100 dark:bg-green-900/30 px-2.5 py-1 text-xs font-medium text-green-800 dark:text-green-400">
                  Healthy
                </span>
              </div>
            </div>
            <div className="space-y-3 mt-4">
              <div className="flex justify-between items-center">
                <span className="text-xs text-gray-600 dark:text-gray-400">Response time</span>
                <span className="text-sm font-semibold text-gray-900 dark:text-white">45ms</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-xs text-gray-600 dark:text-gray-400">Uptime</span>
                <span className="text-sm font-semibold text-gray-900 dark:text-white">99.9%</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-xs text-gray-600 dark:text-gray-400">Last backup</span>
                <span className="text-sm font-semibold text-gray-900 dark:text-white">2 hours ago</span>
              </div>
            </div>
          </div>

          {/* API Server Status */}
          <div className="bg-white dark:bg-gray-800/50 border border-gray-200/80 dark:border-gray-700/50 rounded-xl p-6 backdrop-blur-sm">
            <div className="flex items-start justify-between mb-4">
              <div>
                <h3 className="font-semibold text-gray-900 dark:text-white mb-1">API Server</h3>
                <p className="text-sm text-gray-600 dark:text-gray-400">Backend Services</p>
              </div>
              <div className="flex items-center gap-2">
                <Dot className="text-green-500" size={20} fill="currentColor" />
                <span className="inline-flex items-center rounded-full bg-green-100 dark:bg-green-900/30 px-2.5 py-1 text-xs font-medium text-green-800 dark:text-green-400">
                  Healthy
                </span>
              </div>
            </div>
            <div className="space-y-3 mt-4">
              <div className="flex justify-between items-center">
                <span className="text-xs text-gray-600 dark:text-gray-400">Response time</span>
                <span className="text-sm font-semibold text-gray-900 dark:text-white">120ms</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-xs text-gray-600 dark:text-gray-400">Uptime</span>
                <span className="text-sm font-semibold text-gray-900 dark:text-white">100%</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-xs text-gray-600 dark:text-gray-400">Requests/min</span>
                <span className="text-sm font-semibold text-gray-900 dark:text-white">1,245</span>
              </div>
            </div>
          </div>

          {/* Storage Status */}
          <div className="bg-white dark:bg-gray-800/50 border border-gray-200/80 dark:border-gray-700/50 rounded-xl p-6 backdrop-blur-sm">
            <div className="flex items-start justify-between mb-4">
              <div>
                <h3 className="font-semibold text-gray-900 dark:text-white mb-1">Storage</h3>
                <p className="text-sm text-gray-600 dark:text-gray-400">File Storage</p>
              </div>
              <div className="flex items-center gap-2">
                <Dot className="text-yellow-500" size={20} fill="currentColor" />
                <span className="inline-flex items-center rounded-full bg-yellow-100 dark:bg-yellow-900/30 px-2.5 py-1 text-xs font-medium text-yellow-800 dark:text-yellow-400">
                  Warning
                </span>
              </div>
            </div>
            <div className="space-y-4 mt-4">
              <div>
                <div className="flex justify-between items-center mb-1">
                  <span className="text-xs text-gray-600 dark:text-gray-400">Usage</span>
                  <span className="text-sm font-semibold text-gray-900 dark:text-white">750GB / 1TB</span>
                </div>
                <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                  <div className="bg-gradient-to-r from-yellow-500 to-yellow-600 h-2 rounded-full" style={{ width: '75%' }}></div>
                </div>
              </div>
              <div className="flex justify-between items-center text-xs">
                <span className="text-gray-600 dark:text-gray-400">Growth rate</span>
                <span className="text-gray-900 dark:text-white font-medium">+15GB/week</span>
              </div>
              <div className="flex justify-between items-center text-xs">
                <span className="text-gray-600 dark:text-gray-400">Est. full</span>
                <span className="text-yellow-600 dark:text-yellow-400 font-medium">4 weeks</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Overview of Institutions */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Overview of Institutions</h2>
          <a
            href="/institutions/list"
            className="text-blue-600 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300 font-semibold text-sm flex items-center gap-1 group"
          >
            View All
            <ArrowUpRight size={16} className="group-hover:translate-x-0.5 transition-transform" />
          </a>
        </div>
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {institutions.slice(0, 3).map((institution) => (
            <div
              key={institution.id}
              className="bg-white dark:bg-gray-800/50 border border-gray-200/80 dark:border-gray-700/50 rounded-xl p-6 backdrop-blur-sm hover:shadow-lg dark:hover:shadow-2xl transition-all duration-300 hover:border-blue-300 dark:hover:border-blue-700/50 group"
            >
              <div className="flex items-start justify-between mb-4">
                <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-blue-500/20 to-blue-600/20 dark:from-blue-500/30 dark:to-blue-600/30 flex items-center justify-center group-hover:from-blue-500/30 group-hover:to-blue-600/30 transition-colors">
                  <Building2 className="w-6 h-6 text-blue-600 dark:text-blue-400" />
                </div>
                {institution.is_active && (
                  <span className="inline-flex items-center rounded-full bg-green-100 dark:bg-green-900/30 px-2.5 py-1 text-xs font-medium text-green-800 dark:text-green-400">
                    Active
                  </span>
                )}
              </div>
              <h3 className="font-semibold text-lg mb-1 text-gray-900 dark:text-white line-clamp-2">
                {institution.name}
              </h3>
              <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
                {institution.subdomain}.localhost
              </p>
              <div className="text-xs text-gray-500 dark:text-gray-500 mb-4 truncate">
                {institution.email}
              </div>
              <Link
                to={`/institutions/${institution.id}`}
                state={{ institution }}
                className="text-blue-600 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300 font-semibold text-sm flex items-center gap-1 group/link"
              >
                View Details
                <ArrowUpRight size={14} className="group-hover/link:translate-x-0.5 transition-transform" />
              </Link>
            </div>
          ))}
        </div>
      </section>

      {/* Recent Activity & Quick Links */}
      <section className="space-y-4">
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Activity & Quick Access</h2>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Recent Activity */}
          <div className="bg-white dark:bg-gray-800/50 border border-gray-200/80 dark:border-gray-700/50 rounded-xl backdrop-blur-sm overflow-hidden">
            <div className="p-6 border-b border-gray-200 dark:border-gray-700/50">
              <h3 className="font-semibold text-gray-900 dark:text-white flex items-center gap-2">
                <Dot size={20} className="text-blue-600" fill="currentColor" />
                Recent Activity
              </h3>
            </div>
            <div className="divide-y divide-gray-200 dark:divide-gray-700/50">
              {recentActivity.map((activity) => (
                <div 
                  key={activity.id} 
                  className="p-4 hover:bg-gray-50 dark:hover:bg-gray-700/30 transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <div className="flex-shrink-0">
                      <div className="flex items-center justify-center h-8 w-8 rounded-lg bg-blue-100 dark:bg-blue-900/30">
                        <Dot className="text-blue-600 dark:text-blue-400" size={16} fill="currentColor" />
                      </div>
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-gray-900 dark:text-white">
                        {activity.action}
                      </p>
                      <p className="text-xs text-gray-600 dark:text-gray-400 mt-0.5">
                        by <span className="font-medium">{activity.user}</span>
                      </p>
                    </div>
                    <div className="flex-shrink-0">
                      <p className="text-xs font-medium text-gray-500 dark:text-gray-400">
                        {activity.timestamp}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Quick Links */}
          <div className="bg-white dark:bg-gray-800/50 border border-gray-200/80 dark:border-gray-700/50 rounded-xl backdrop-blur-sm overflow-hidden">
            <div className="p-6 border-b border-gray-200 dark:border-gray-700/50">
              <h3 className="font-semibold text-gray-900 dark:text-white flex items-center gap-2">
                <ArrowUpRight size={20} className="text-purple-600" />
                Quick Links
              </h3>
            </div>
            <div className="divide-y divide-gray-200 dark:divide-gray-700/50">
              {/* Institution Management */}
              <a
                href="/institutions"
                className="p-4 hover:bg-gray-50 dark:hover:bg-gray-700/30 transition-colors flex items-center gap-3 group"
              >
                <div className="flex items-center justify-center h-10 w-10 rounded-lg bg-blue-100 dark:bg-blue-900/30 group-hover:bg-blue-200 dark:group-hover:bg-blue-900/50 transition-colors">
                  <Building2 className="text-blue-600 dark:text-blue-400" size={18} />
                </div>
                <div className="flex-1">
                  <p className="text-sm font-semibold text-gray-900 dark:text-white">
                    Manage Institutions
                  </p>
                  <p className="text-xs text-gray-600 dark:text-gray-400">
                    View and manage all institutions
                  </p>
                </div>
              </a>

              {/* User Management */}
              <a
                href="/users"
                className="p-4 hover:bg-gray-50 dark:hover:bg-gray-700/30 transition-colors flex items-center gap-3 group"
              >
                <div className="flex items-center justify-center h-10 w-10 rounded-lg bg-green-100 dark:bg-green-900/30 group-hover:bg-green-200 dark:group-hover:bg-green-900/50 transition-colors">
                  <Users className="text-green-600 dark:text-green-400" size={18} />
                </div>
                <div className="flex-1">
                  <p className="text-sm font-semibold text-gray-900 dark:text-white">
                    User Management
                  </p>
                  <p className="text-xs text-gray-600 dark:text-gray-400">
                    Manage users and permissions
                  </p>
                </div>
              </a>

              {/* Reports & Analytics */}
              <a
                href="/monitoring"
                className="p-4 hover:bg-gray-50 dark:hover:bg-gray-700/30 transition-colors flex items-center gap-3 group"
              >
                <div className="flex items-center justify-center h-10 w-10 rounded-lg bg-orange-100 dark:bg-orange-900/30 group-hover:bg-orange-200 dark:group-hover:bg-orange-900/50 transition-colors">
                  <BarChart3 className="text-orange-600 dark:text-orange-400" size={18} />
                </div>
                <div className="flex-1">
                  <p className="text-sm font-semibold text-gray-900 dark:text-white">
                    Analytics
                  </p>
                  <p className="text-xs text-gray-600 dark:text-gray-400">
                    View system analytics and reports
                  </p>
                </div>
              </a>

              {/* Security Settings */}
              <a
                href="/security"
                className="p-4 hover:bg-gray-50 dark:hover:bg-gray-700/30 transition-colors flex items-center gap-3 group"
              >
                <div className="flex items-center justify-center h-10 w-10 rounded-lg bg-red-100 dark:bg-red-900/30 group-hover:bg-red-200 dark:group-hover:bg-red-900/50 transition-colors">
                  <Shield className="text-red-600 dark:text-red-400" size={18} />
                </div>
                <div className="flex-1">
                  <p className="text-sm font-semibold text-gray-900 dark:text-white">
                    Security
                  </p>
                  <p className="text-xs text-gray-600 dark:text-gray-400">
                    Manage roles and permissions
                  </p>
                </div>
              </a>

              {/* Settings */}
              <a
                href="/config"
                className="p-4 hover:bg-gray-50 dark:hover:bg-gray-700/30 transition-colors flex items-center gap-3 group"
              >
                <div className="flex items-center justify-center h-10 w-10 rounded-lg bg-slate-100 dark:bg-slate-900/30 group-hover:bg-slate-200 dark:group-hover:bg-slate-900/50 transition-colors">
                  <Settings className="text-slate-600 dark:text-slate-400" size={18} />
                </div>
                <div className="flex-1">
                  <p className="text-sm font-semibold text-gray-900 dark:text-white">
                    Settings
                  </p>
                  <p className="text-xs text-gray-600 dark:text-gray-400">
                    Platform configuration
                  </p>
                </div>
              </a>

              {/* Help & Support */}
              <a
                href="/support"
                className="p-4 hover:bg-gray-50 dark:hover:bg-gray-700/30 transition-colors flex items-center gap-3 group"
              >
                <div className="flex items-center justify-center h-10 w-10 rounded-lg bg-purple-100 dark:bg-purple-900/30 group-hover:bg-purple-200 dark:group-hover:bg-purple-900/50 transition-colors">
                  <HelpCircle className="text-purple-600 dark:text-purple-400" size={18} />
                </div>
                <div className="flex-1">
                  <p className="text-sm font-semibold text-gray-900 dark:text-white">
                    Help & Support
                  </p>
                  <p className="text-xs text-gray-600 dark:text-gray-400">
                    Documentation and support
                  </p>
                </div>
              </a>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
