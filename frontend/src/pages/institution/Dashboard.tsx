import { useEffect, useState } from "react";
import { useAuthStore } from "@stores/authStore";
import { apiClient } from "@services/apiClient";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import {
  Users,
  Building2,
  BookOpen,
  DollarSign,
  GraduationCap,
  Clock,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";

interface InstitutionData {
  id: string;
  name: string;
  subdomain: string;
  email: string;
  website_url?: string;
  description?: string;
  is_active: boolean;
  created_at: string;
}

interface DashboardStats {
  totalUsers: number;
  activeUsers: number;
  totalAuditLogs: number;
  totalStudents?: number;
  totalCourses?: number;
  totalRevenue?: number;
  outstandingAmount?: number;
}

interface RecentActivity {
  id: string;
  action: string;
  timestamp: string;
  user: string;
  status: "success" | "pending" | "warning";
}

export function InstitutionDashboard() {
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const [institution, setInstitution] = useState<InstitutionData | null>(null);
  const [stats, setStats] = useState<DashboardStats>({
    totalUsers: 0,
    activeUsers: 0,
    totalAuditLogs: 0,
    totalStudents: 0,
    totalCourses: 0,
    totalRevenue: 0,
    outstandingAmount: 0,
  });
  const [recentActivity] = useState<RecentActivity[]>([
    {
      id: "1",
      action: "User created successfully",
      timestamp: "2 hours ago",
      user: "System",
      status: "success",
    },
    {
      id: "2",
      action: "Course enrollment updated",
      timestamp: "4 hours ago",
      user: "Admin",
      status: "success",
    },
    {
      id: "3",
      action: "Payment received",
      timestamp: "6 hours ago",
      user: "Finance",
      status: "success",
    },
  ]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) {
      navigate("/login");
      return;
    }
    fetchInstitutionData();
  }, [user, navigate]);

  const fetchInstitutionData = async () => {
    try {
      setLoading(true);

      // Fetch institution info via current/info endpoint
      const institutionRes = await apiClient.get("/institutions/current/info");
      if (institutionRes.success && institutionRes.data) {
        setInstitution(institutionRes.data as InstitutionData);
      }

      // Fetch dashboard stats
      const statsRes = await apiClient.get("/institutions/current/stats");
      if (statsRes.success && statsRes.data) {
        setStats(statsRes.data as DashboardStats);
      }
    } catch (err: any) {
      console.error("Failed to load institution data:", err);
      toast.error("Failed to load dashboard data");
    } finally {
      setLoading(false);
    }
  };



  if (loading) {
    return (
      <div className="min-h-[60vh] bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-950 dark:to-slate-900 flex items-center justify-center">
        <div className="space-y-4 text-center">
          <div className="animate-spin rounded-full h-14 w-14 border-4 border-blue-200 border-t-blue-600 mx-auto" />
          <p className="text-slate-600 dark:text-slate-400 font-medium">
            Loading dashboard...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      {/* Hero Section - Reduced Size */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div className="flex-1">
            <h1 className="text-2xl md:text-3xl font-bold text-slate-900 dark:text-white mb-1 leading-tight">
              Welcome back,{" "}
              <span className="bg-gradient-to-r from-blue-600 to-cyan-600 bg-clip-text text-transparent">
                {user?.firstName}
              </span>
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-400">
              {institution?.name} — Manage students, courses, revenue, and institutional operations
            </p>
          </div>

          {/* Status Badge */}
          {institution?.is_active && (
            <div className="flex items-center gap-2 px-3 py-2 bg-gradient-to-r from-emerald-50 to-emerald-100 dark:from-emerald-900/20 dark:to-emerald-800/20 rounded-full border border-emerald-200 dark:border-emerald-700/50">
              <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              <span className="text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                System Active
              </span>
            </div>
          )}
        </div>

        {/* Key Statistics - Modern 2026 Style Cards */}
        <div className="grid gap-4 grid-cols-2 sm:grid-cols-4">
          {/* Users Stat Card */}
          <div className="group relative rounded-xl overflow-hidden bg-white/40 dark:bg-slate-800/40 backdrop-blur-xl border border-white/20 dark:border-slate-700/20 p-8 shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-1">
            <div className="absolute inset-0 bg-gradient-to-br from-blue-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
            <div className="relative z-10 flex items-start justify-between">
              <div>
                <p className="text-xs font-medium text-slate-600 dark:text-slate-300">Users</p>
                <p className="text-3xl font-bold text-slate-900 dark:text-white mt-2">{stats.totalUsers}</p>
              </div>
              <div className="p-2.5 rounded-lg bg-blue-100/60 dark:bg-blue-900/40 backdrop-blur-sm">
                <Users className="w-5 h-5 text-blue-600 dark:text-blue-400" />
              </div>
            </div>
          </div>

          {/* Students Stat Card */}
          <div className="group relative rounded-xl overflow-hidden bg-white/40 dark:bg-slate-800/40 backdrop-blur-xl border border-white/20 dark:border-slate-700/20 p-5 shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-1">
            <div className="absolute inset-0 bg-gradient-to-br from-indigo-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
            <div className="relative z-10 flex items-start justify-between">
              <div>
                <p className="text-xs font-medium text-slate-600 dark:text-slate-300">Students</p>
                <p className="text-3xl font-bold text-slate-900 dark:text-white mt-2">{stats.totalStudents || 0}</p>
              </div>
              <div className="p-2.5 rounded-lg bg-indigo-100/60 dark:bg-indigo-900/40 backdrop-blur-sm">
                <GraduationCap className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
              </div>
            </div>
          </div>

          {/* Courses Stat Card */}
          <div className="group relative rounded-xl overflow-hidden bg-white/40 dark:bg-slate-800/40 backdrop-blur-xl border border-white/20 dark:border-slate-700/20 p-5 shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-1">
            <div className="absolute inset-0 bg-gradient-to-br from-cyan-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
            <div className="relative z-10 flex items-start justify-between">
              <div>
                <p className="text-xs font-medium text-slate-600 dark:text-slate-300">Courses</p>
                <p className="text-3xl font-bold text-slate-900 dark:text-white mt-2">{stats.totalCourses || 0}</p>
              </div>
              <div className="p-2.5 rounded-lg bg-cyan-100/60 dark:bg-cyan-900/40 backdrop-blur-sm">
                <BookOpen className="w-5 h-5 text-cyan-600 dark:text-cyan-400" />
              </div>
            </div>
          </div>

          {/* Revenue Stat Card */}
          <div className="group relative rounded-xl overflow-hidden bg-white/40 dark:bg-slate-800/40 backdrop-blur-xl border border-white/20 dark:border-slate-700/20 p-5 shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-1">
            <div className="absolute inset-0 bg-gradient-to-br from-emerald-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
            <div className="relative z-10 flex items-start justify-between">
              <div>
                <p className="text-xs font-medium text-slate-600 dark:text-slate-300">Revenue</p>
                <p className="text-3xl font-bold text-slate-900 dark:text-white mt-2">₦{((stats.totalRevenue || 0) / 1000000).toFixed(1)}M</p>
              </div>
              <div className="p-2.5 rounded-lg bg-emerald-100/60 dark:bg-emerald-900/40 backdrop-blur-sm">
                <DollarSign className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
              </div>
            </div>
          </div>
        </div>

        {/* Quick Access Cards - Modern 2026 Style */}
        <div className="space-y-4">
          <div className="flex items-center gap-2">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">Quick Actions</h2>
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">(More in sidebar)</span>
          </div>

          <div className="grid gap-4 grid-cols-2 sm:grid-cols-2 lg:grid-cols-4">
            {/* Students Card */}
            <button
              onClick={() => navigate("/students")}
              className="group relative rounded-xl overflow-hidden bg-white/40 dark:bg-slate-800/40 backdrop-blur-xl border border-white/20 dark:border-slate-700/20 p-5 shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-1"
            >
              <div className="absolute inset-0 bg-gradient-to-br from-indigo-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
              <div className="relative z-10 flex flex-col items-start justify-between h-full">
                <div>
                  <GraduationCap className="w-6 h-6 text-indigo-600 dark:text-indigo-400 mb-3" />
                </div>
                <div className="w-full">
                  <p className="text-sm font-semibold text-slate-900 dark:text-white mb-1">
                    Students
                  </p>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">View & manage</p>
                </div>
              </div>
            </button>

            {/* Courses Card */}
            <button
              onClick={() => navigate("/courses")}
              className="group relative rounded-xl overflow-hidden bg-white/40 dark:bg-slate-800/40 backdrop-blur-xl border border-white/20 dark:border-slate-700/20 p-5 shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-1"
            >
              <div className="absolute inset-0 bg-gradient-to-br from-cyan-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
              <div className="relative z-10 flex flex-col items-start justify-between h-full">
                <div>
                  <BookOpen className="w-6 h-6 text-cyan-600 dark:text-cyan-400 mb-3" />
                </div>
                <div className="w-full">
                  <p className="text-sm font-semibold text-slate-900 dark:text-white mb-1">
                    Courses
                  </p>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">Manage curriculum</p>
                </div>
              </div>
            </button>

            {/* Revenue Card */}
            <button
              onClick={() => navigate("/billing")}
              className="group relative rounded-xl overflow-hidden bg-white/40 dark:bg-slate-800/40 backdrop-blur-xl border border-white/20 dark:border-slate-700/20 p-5 shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-1"
            >
              <div className="absolute inset-0 bg-gradient-to-br from-emerald-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
              <div className="relative z-10 flex flex-col items-start justify-between h-full">
                <div>
                  <DollarSign className="w-6 h-6 text-emerald-600 dark:text-emerald-400 mb-3" />
                </div>
                <div className="w-full">
                  <p className="text-sm font-semibold text-slate-900 dark:text-white mb-1">
                    Revenue
                  </p>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">Billing & payments</p>
                </div>
              </div>
            </button>

            {/* Users Card */}
            <button
              onClick={() => navigate("/users")}
              className="group relative rounded-xl overflow-hidden bg-white/40 dark:bg-slate-800/40 backdrop-blur-xl border border-white/20 dark:border-slate-700/20 p-5 shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-1"
            >
              <div className="absolute inset-0 bg-gradient-to-br from-blue-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
              <div className="relative z-10 flex flex-col items-start justify-between h-full">
                <div>
                  <Users className="w-6 h-6 text-blue-600 dark:text-blue-400 mb-3" />
                </div>
                <div className="w-full">
                  <p className="text-sm font-semibold text-slate-900 dark:text-white mb-1">
                    Users
                  </p>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">Admin & roles</p>
                </div>
              </div>
            </button>
          </div>
        </div>

        {/* Recent Activity & Institution Information - Modern 2026 Style */}
        <div className="grid gap-6 md:grid-cols-2">
          {/* Recent Activity Section - Modern Glassmorphism */}
          <div className="relative rounded-xl overflow-hidden bg-white/40 dark:bg-slate-800/40 backdrop-blur-xl border border-white/20 dark:border-slate-700/20 shadow-lg hover:shadow-xl transition-all duration-300">
            {/* Subtle Header Gradient */}
            <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/20 dark:via-slate-700/20 to-transparent" />

            {/* Header */}
            <div className="relative z-10 px-5 py-4 border-b border-white/10 dark:border-slate-700/20 flex items-center justify-between">
              <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <div className="p-2 rounded-lg bg-blue-100/60 dark:bg-blue-900/40 backdrop-blur-sm">
                  <Clock className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                </div>
                Recent Activity
              </h3>
              <button
                onClick={() => navigate("/audit-logs")}
                className="text-xs font-semibold text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 transition-colors px-2 py-1 rounded hover:bg-blue-100/40 dark:hover:bg-blue-900/20"
              >
                View All
              </button>
            </div>

            {/* Activity List */}
            <div className="relative z-10 divide-y divide-white/10 dark:divide-slate-700/20">
              {recentActivity.map((activity) => (
                <div
                  key={activity.id}
                  className="px-5 py-3 hover:bg-white/20 dark:hover:bg-slate-700/30 transition-colors"
                >
                  <div className="flex items-start gap-3">
                    {activity.status === "success" && (
                      <CheckCircle2 className="w-4 h-4 text-emerald-500 flex-shrink-0 mt-0.5" />
                    )}
                    {activity.status === "pending" && (
                      <Clock className="w-4 h-4 text-amber-500 flex-shrink-0 mt-0.5" />
                    )}
                    {activity.status === "warning" && (
                      <AlertCircle className="w-4 h-4 text-red-500 flex-shrink-0 mt-0.5" />
                    )}

                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-medium text-slate-900 dark:text-white">
                        {activity.action}
                      </p>
                      <div className="flex items-center gap-2 mt-1">
                        <span className="text-xs text-slate-600 dark:text-slate-400">
                          {activity.user}
                        </span>
                        <span className="text-xs text-slate-400">•</span>
                        <span className="text-xs text-slate-500">{activity.timestamp}</span>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Institution Information Section - Modern Glassmorphism */}
          {institution && (
            <div className="relative rounded-xl overflow-hidden bg-white/40 dark:bg-slate-800/40 backdrop-blur-xl border border-white/20 dark:border-slate-700/20 shadow-lg hover:shadow-xl transition-all duration-300">
              {/* Subtle Header Gradient */}
              <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/20 dark:via-slate-700/20 to-transparent" />

              {/* Header */}
              <div className="relative z-10 px-5 py-4 border-b border-white/10 dark:border-slate-700/20 flex items-center justify-between">
                <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <div className="p-2 rounded-lg bg-green-100/60 dark:bg-green-900/40 backdrop-blur-sm">
                    <Building2 className="w-4 h-4 text-green-600 dark:text-green-400" />
                  </div>
                  Institution Details
                </h3>
                <button
                  onClick={() => navigate(`/institution/${institution.id}`)}
                  className="text-xs font-semibold text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 transition-colors px-2 py-1 rounded hover:bg-blue-100/40 dark:hover:bg-blue-900/20"
                >
                  Edit
                </button>
              </div>

              {/* Content */}
              <div className="relative z-10 p-5 space-y-4">
                {/* Name */}
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-600 dark:text-slate-400 uppercase tracking-wider">
                    Name
                  </label>
                  <p className="text-sm font-semibold text-slate-900 dark:text-white">
                    {institution.name}
                  </p>
                </div>

                {/* Subdomain */}
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-600 dark:text-slate-400 uppercase tracking-wider">
                    Subdomain
                  </label>
                  <p className="text-sm font-semibold text-slate-900 dark:text-white font-mono bg-slate-100/40 dark:bg-slate-900/30 px-2.5 py-1.5 rounded-lg border border-white/10 dark:border-slate-700/20">
                    {institution.subdomain}
                  </p>
                </div>

                {/* Email */}
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-600 dark:text-slate-400 uppercase tracking-wider">
                    Email
                  </label>
                  <p className="text-sm font-semibold text-slate-900 dark:text-white break-all">
                    {institution.email}
                  </p>
                </div>

                {/* Status */}
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-600 dark:text-slate-400 uppercase tracking-wider">
                    Status
                  </label>
                  <div className="flex items-center gap-2 mt-1">
                    <div
                      className={`w-2.5 h-2.5 rounded-full ${
                        institution.is_active ? "bg-emerald-500" : "bg-slate-400"
                      }`}
                    />
                    <span
                      className={`text-sm font-semibold ${
                        institution.is_active
                          ? "text-emerald-600 dark:text-emerald-400"
                          : "text-slate-600 dark:text-slate-400"
                      }`}
                    >
                      {institution.is_active ? "Active" : "Inactive"}
                    </span>
                  </div>
                </div>

                {/* Footer - Created Date */}
                <div className="pt-3 border-t border-white/10 dark:border-slate-700/20">
                  <p className="text-xs text-slate-600 dark:text-slate-400">
                    Created on{" "}
                    <span className="font-semibold text-slate-900 dark:text-slate-200">
                      {new Date(institution.created_at).toLocaleDateString("en-US", {
                        year: "numeric",
                        month: "long",
                        day: "numeric",
                      })}
                    </span>
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
  );
}
