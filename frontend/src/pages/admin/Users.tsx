import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { Plus, ChevronDown, ChevronUp, Trash2, Edit2, Search, Shield } from "lucide-react";
import { apiClient } from "@services/apiClient";
import { toast } from "sonner";
import { Tooltip } from "@components/Tooltip";
import { Dropdown } from "@components/Dropdown";

interface PlatformUser {
  id: string;
  email: string;
  first_name: string | null;
  last_name: string | null;
  role: string;
  is_active: boolean;
  created_at: string;
  last_login: string | null;
}

type SortField = "email" | "created_at" | "role" | "first_name";
type SortOrder = "asc" | "desc";

interface ConfirmModal {
  isOpen: boolean;
  type: "delete" | "deactivate" | "activate" | null;
  userId: string | null;
  userName: string | null;
}

/**
 * SuperAdminUsers - Manage platform-wide users (superadmin, support staff)
 */
export function SuperAdminUsers() {
  const [users, setUsers] = useState<PlatformUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedRows, setSelectedRows] = useState<Set<string>>(new Set());
  const [sortConfig, setSortConfig] = useState<{ field: SortField; order: SortOrder }>({
    field: "created_at",
    order: "desc",
  });
  const [searchTerm, setSearchTerm] = useState("");
  const [filterRole, setFilterRole] = useState<"all" | "superadmin" | "support">("all");
  const [filterStatus, setFilterStatus] = useState<"all" | "active" | "inactive">("all");

  // Modal states
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [selectedUser, setSelectedUser] = useState<PlatformUser | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Form state
  const [formData, setFormData] = useState({
    email: "",
    password: "",
    first_name: "",
    last_name: "",
    role: "support",
  });

  // Confirmation modal state
  const [confirmModal, setConfirmModal] = useState<ConfirmModal>({
    isOpen: false,
    type: null,
    userId: null,
    userName: null,
  });

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      const response = await apiClient.get<PlatformUser[]>("/auth/platform-users");

      if (response.success && Array.isArray(response.data)) {
        setUsers(response.data);
      }
    } catch (err) {
      toast.error("Failed to load users");
    } finally {
      setLoading(false);
    }
  };

  const handleCreateUser = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.email || (isCreateModalOpen && !isEditMode && !formData.password)) {
      toast.error("Email and password are required for new users");
      return;
    }

    try {
      setIsSubmitting(true);

      if (isEditMode && selectedUser) {
        // Update existing user
        const response = await apiClient.put(`/auth/platform-users/${selectedUser.id}`, {
          email: formData.email,
          first_name: formData.first_name || null,
          last_name: formData.last_name || null,
          role: formData.role,
          password: formData.password || undefined,
        });

        if (response.success) {
          toast.success("User updated successfully");
          setIsCreateModalOpen(false);
          setIsEditMode(false);
          setSelectedUser(null);
          resetForm();
          await fetchUsers();
        } else {
          toast.error("Failed to update user");
        }
      } else {
        // Create new user
        const response = await apiClient.post("/auth/platform-users", {
          email: formData.email,
          password: formData.password,
          first_name: formData.first_name || null,
          last_name: formData.last_name || null,
          role: formData.role,
        });

        if (response.success) {
          toast.success("User created successfully");
          setIsCreateModalOpen(false);
          resetForm();
          await fetchUsers();
        } else {
          toast.error("Failed to create user");
        }
      }
    } catch (err: any) {
      toast.error(err.message || "Operation failed");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteUser = (id: string, userName: string) => {
    setConfirmModal({
      isOpen: true,
      type: "delete",
      userId: id,
      userName,
    });
  };

  const handleConfirmDelete = async () => {
    if (!confirmModal.userId) return;

    try {
      const response = await apiClient.delete(`/auth/platform-users/${confirmModal.userId}`);

      if (response.success) {
        toast.success("User deleted successfully");
        await fetchUsers();
      } else {
        toast.error("Failed to delete user");
      }
    } catch (err) {
      toast.error("Failed to delete user");
    } finally {
      setConfirmModal({
        isOpen: false,
        type: null,
        userId: null,
        userName: null,
      });
    }
  };

  const handleDeactivateUser = (id: string, userName: string, isActive: boolean) => {
    setConfirmModal({
      isOpen: true,
      type: isActive ? "deactivate" : "activate",
      userId: id,
      userName,
    });
  };

  const handleConfirmStatusChange = async () => {
    if (!confirmModal.userId) return;

    try {
      const newStatus = confirmModal.type === "activate";
      const response = await apiClient.put(`/auth/platform-users/${confirmModal.userId}`, {
        is_active: newStatus,
      });

      if (response.success) {
        toast.success(`User ${newStatus ? "activated" : "deactivated"} successfully`);
        await fetchUsers();
      } else {
        toast.error("Failed to update user status");
      }
    } catch (err) {
      toast.error("Failed to update user status");
    } finally {
      setConfirmModal({
        isOpen: false,
        type: null,
        userId: null,
        userName: null,
      });
    }
  };

  const resetForm = () => {
    setFormData({
      email: "",
      password: "",
      first_name: "",
      last_name: "",
      role: "support",
    });
  };

  const handleEditUser = (user: PlatformUser) => {
    setSelectedUser(user);
    setFormData({
      email: user.email,
      password: "",
      first_name: user.first_name || "",
      last_name: user.last_name || "",
      role: user.role,
    });
    setIsEditMode(true);
    setIsCreateModalOpen(true);
  };

  // Filter and search
  const filteredUsers = users.filter((u) => {
    const matchesSearch =
      u.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      u.first_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      u.last_name?.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesRole = filterRole === "all" || u.role === filterRole;

    const matchesStatus =
      filterStatus === "all" ||
      (filterStatus === "active" && u.is_active) ||
      (filterStatus === "inactive" && !u.is_active);

    return matchesSearch && matchesRole && matchesStatus;
  });

  // Sort
  const sortedUsers = [...filteredUsers].sort((a, b) => {
    let aValue: string = "";
    let bValue: string = "";

    if (sortConfig.field === "email") {
      aValue = a.email;
      bValue = b.email;
    } else if (sortConfig.field === "first_name") {
      aValue = a.first_name || "";
      bValue = b.first_name || "";
    } else if (sortConfig.field === "role") {
      aValue = a.role;
      bValue = b.role;
    } else if (sortConfig.field === "created_at") {
      aValue = a.created_at;
      bValue = b.created_at;
    }

    if (sortConfig.order === "asc") {
      return String(aValue).localeCompare(String(bValue));
    }
    return String(bValue).localeCompare(String(aValue));
  });

  const toggleSelectAll = () => {
    if (selectedRows.size === sortedUsers.length) {
      setSelectedRows(new Set());
    } else {
      setSelectedRows(new Set(sortedUsers.map((u) => u.id)));
    }
  };

  const toggleSelectRow = (id: string) => {
    const newSelected = new Set(selectedRows);
    if (newSelected.has(id)) {
      newSelected.delete(id);
    } else {
      newSelected.add(id);
    }
    setSelectedRows(newSelected);
  };

  const handleSort = (field: SortField) => {
    if (sortConfig.field === field) {
      setSortConfig({
        field,
        order: sortConfig.order === "asc" ? "desc" : "asc",
      });
    } else {
      setSortConfig({ field, order: "asc" });
    }
  };

  const SortIcon = ({ field }: { field: SortField }) => {
    if (sortConfig.field !== field) {
      return <ChevronDown size={16} className="text-gray-400" />;
    }
    return sortConfig.order === "asc" ? (
      <ChevronUp size={16} className="text-blue-600 dark:text-blue-400" />
    ) : (
      <ChevronDown size={16} className="text-blue-600 dark:text-blue-400" />
    );
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600 dark:text-gray-400">Loading users...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Platform Users</h1>
          <p className="text-gray-600 dark:text-gray-400 mt-1">
            Manage superadmin and support staff accounts
          </p>
        </div>
        <button
          onClick={() => {
            setIsEditMode(false);
            setSelectedUser(null);
            resetForm();
            setIsCreateModalOpen(true);
          }}
          className="flex items-center gap-2 px-4 py-2.5 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white rounded-lg font-medium text-sm transition-all duration-200 whitespace-nowrap"
        >
          <Plus size={18} />
          New User
        </button>
      </div>

      {/* Filters and Search */}
      <div className="flex flex-col lg:flex-row gap-4">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
          <input
            type="text"
            placeholder="Search by email, name..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
        </div>

        {/* Role Dropdown */}
        <div className="min-w-48">
          <Dropdown
            options={[
              { label: "All Roles", value: "all" },
              { label: "SuperAdmin", value: "superadmin" },
              { label: "Support", value: "support" },
            ]}
            value={filterRole}
            onChange={(val) => setFilterRole(val as any)}
            placeholder="Select role..."
            searchable={false}
          />
        </div>

        {/* Status Dropdown */}
        <div className="min-w-48">
          <Dropdown
            options={[
              { label: "All Status", value: "all" },
              { label: "Active", value: "active" },
              { label: "Inactive", value: "inactive" },
            ]}
            value={filterStatus}
            onChange={(val) => setFilterStatus(val as any)}
            placeholder="Select status..."
            searchable={false}
          />
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto border border-gray-200 dark:border-gray-700 rounded-lg">
        <table className="w-full">
          {/* Header */}
          <thead className="bg-gray-50 dark:bg-gray-700/50 border-b border-gray-200 dark:border-gray-700">
            <tr>
              <th className="px-4 py-3 text-left w-12">
                <input
                  type="checkbox"
                  checked={selectedRows.size === sortedUsers.length && sortedUsers.length > 0}
                  onChange={toggleSelectAll}
                  className="rounded border-gray-300 dark:border-gray-600 text-blue-600 focus:ring-blue-500"
                />
              </th>
              <th className="px-4 py-3 text-left">
                <button
                  onClick={() => handleSort("first_name")}
                  className="flex items-center gap-2 font-semibold text-gray-700 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white transition-colors"
                >
                  Name
                  <SortIcon field="first_name" />
                </button>
              </th>
              <th className="px-4 py-3 text-left">
                <button
                  onClick={() => handleSort("email")}
                  className="flex items-center gap-2 font-semibold text-gray-700 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white transition-colors"
                >
                  Email
                  <SortIcon field="email" />
                </button>
              </th>
              <th className="px-4 py-3 text-left">
                <button
                  onClick={() => handleSort("role")}
                  className="flex items-center gap-2 font-semibold text-gray-700 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white transition-colors"
                >
                  Role
                  <SortIcon field="role" />
                </button>
              </th>
              <th className="px-4 py-3 text-left font-semibold text-gray-700 dark:text-gray-300">Status</th>
              <th className="px-4 py-3 text-left">
                <button
                  onClick={() => handleSort("created_at")}
                  className="flex items-center gap-2 font-semibold text-gray-700 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white transition-colors"
                >
                  Created
                  <SortIcon field="created_at" />
                </button>
              </th>
              <th className="px-4 py-3 text-right font-semibold text-gray-700 dark:text-gray-300">Actions</th>
            </tr>
          </thead>

          {/* Body */}
          <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
            {sortedUsers.length === 0 ? (
              <tr>
                <td colSpan={6} className="text-center py-8">
                  <p className="text-gray-500 dark:text-gray-400">No users found</p>
                </td>
              </tr>
            ) : (
              sortedUsers.map((user) => (
                <tr
                  key={user.id}
                  className="hover:bg-gray-50 dark:hover:bg-gray-700/30 transition-colors"
                >
                  <td className="px-4 py-3">
                    <input
                      type="checkbox"
                      checked={selectedRows.has(user.id)}
                      onChange={() => toggleSelectRow(user.id)}
                      className="rounded border-gray-300 dark:border-gray-600 text-blue-600 focus:ring-blue-500"
                    />
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-400 to-blue-600 flex items-center justify-center text-white font-semibold text-sm">
                        {(user.first_name?.charAt(0) || user.email.charAt(0)).toUpperCase()}
                      </div>
                      <p className="font-medium text-gray-900 dark:text-white">
                        {user.first_name && user.last_name
                          ? `${user.first_name} ${user.last_name}`
                          : user.first_name || "N/A"}
                      </p>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <p className="text-gray-900 dark:text-white">{user.email}</p>
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={`inline-flex px-2.5 py-1 rounded-full text-xs font-medium ${
                        user.role === "superadmin"
                          ? "bg-purple-100 dark:bg-purple-900/30 text-purple-800 dark:text-purple-300"
                          : "bg-cyan-100 dark:bg-cyan-900/30 text-cyan-800 dark:text-cyan-300"
                      }`}
                    >
                      {user.role}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium ${
                        user.is_active
                          ? "bg-green-100 dark:bg-green-900/30 text-green-800 dark:text-green-300"
                          : "bg-gray-100 dark:bg-gray-700 text-gray-800 dark:text-gray-300"
                      }`}
                    >
                      <span
                        className={`w-2 h-2 rounded-full ${
                          user.is_active ? "bg-green-600" : "bg-gray-400"
                        }`}
                      />
                      {user.is_active ? "Active" : "Inactive"}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-sm text-gray-600 dark:text-gray-400">
                    {new Date(user.created_at).toLocaleDateString()}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center justify-end gap-2">
                      <Tooltip content="Edit User">
                        <button
                          onClick={() => handleEditUser(user)}
                          className="p-2 text-orange-600 dark:text-orange-400 hover:bg-orange-100 dark:hover:bg-orange-900/30 rounded-lg transition-colors"
                        >
                          <Edit2 size={16} />
                        </button>
                      </Tooltip>
                      <Tooltip content={user.is_active ? "Deactivate User" : "Activate User"}>
                        <button
                          onClick={() => handleDeactivateUser(user.id, user.email, user.is_active)}
                          className={`p-2 rounded-lg transition-colors ${
                            user.is_active
                              ? "text-yellow-600 dark:text-yellow-400 hover:bg-yellow-100 dark:hover:bg-yellow-900/30"
                              : "text-green-600 dark:text-green-400 hover:bg-green-100 dark:hover:bg-green-900/30"
                          }`}
                        >
                          <Shield size={16} />
                        </button>
                      </Tooltip>
                      <Tooltip content="Delete User">
                        <button
                          onClick={() => handleDeleteUser(user.id, user.email)}
                          className="p-2 text-red-600 dark:text-red-400 hover:bg-red-100 dark:hover:bg-red-900/30 rounded-lg transition-colors"
                        >
                          <Trash2 size={16} />
                        </button>
                      </Tooltip>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Results Count */}
      <div className="text-sm text-gray-600 dark:text-gray-400">
        Showing <span className="font-medium">{sortedUsers.length}</span> of{" "}
        <span className="font-medium">{users.length}</span> users
      </div>

      {/* Create/Edit Modal */}
      {isCreateModalOpen &&
        createPortal(
          <div className="fixed inset-0 bg-black/60 dark:bg-black/80 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl w-full max-w-lg max-h-[90vh] flex flex-col border border-gray-100 dark:border-gray-700/50">
              {/* Header - Fixed */}
              <div className="flex-shrink-0 flex items-center justify-between p-7 border-b-2 border-gray-100 dark:border-gray-700/50 bg-gradient-to-br from-slate-50 to-white dark:from-gray-700/20 dark:to-gray-800 rounded-t-2xl">
                <div className="flex-1">
                  <h2 className="text-2xl font-bold bg-gradient-to-r from-gray-900 to-gray-700 dark:from-white dark:to-gray-300 bg-clip-text text-transparent">
                    {isEditMode ? "Edit Platform User" : "Create New Platform User"}
                  </h2>
                  <p className="text-sm text-gray-600 dark:text-gray-400 mt-2">
                    {isEditMode ? "Update user information and permissions" : "Add a new admin or support user"}
                  </p>
                </div>
                <button
                  onClick={() => {
                    setIsCreateModalOpen(false);
                    setIsEditMode(false);
                    setSelectedUser(null);
                    resetForm();
                  }}
                  className="flex-shrink-0 p-2 text-gray-500 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-700 hover:text-gray-700 dark:hover:text-gray-300 rounded-lg transition-all duration-200"
                  aria-label="Close modal"
                >
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>

              {/* Content - Scrollable */}
              <div className="flex-1 overflow-y-auto px-7 py-7 scrollbar-thin scrollbar-thumb-gray-300 dark:scrollbar-thumb-gray-600">
                <form onSubmit={handleCreateUser} id="createUserForm" className="space-y-6">
                  {/* First Row - First Name and Last Name */}
                  <div className="grid grid-cols-2 gap-5">
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2.5">
                        First Name
                      </label>
                      <input
                        type="text"
                        value={formData.first_name}
                        onChange={(e) => setFormData({ ...formData, first_name: e.target.value })}
                        className="w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:focus:border-blue-400 transition-all"
                        placeholder="John"
                        disabled={isSubmitting}
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2.5">
                        Last Name
                      </label>
                      <input
                        type="text"
                        value={formData.last_name}
                        onChange={(e) => setFormData({ ...formData, last_name: e.target.value })}
                        className="w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:focus:border-blue-400 transition-all"
                        placeholder="Doe"
                        disabled={isSubmitting}
                      />
                    </div>
                  </div>

                  {/* Second Row - Email and Password */}
                  <div className="grid grid-cols-2 gap-5">
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2.5">
                        Email Address <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="email"
                        required
                        value={formData.email}
                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                        className="w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:focus:border-blue-400 transition-all"
                        placeholder="user@email.com"
                        disabled={isSubmitting}
                      />
                    </div>
                    {!isEditMode && (
                      <div>
                        <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2.5">
                          Password <span className="text-red-500">*</span>
                        </label>
                        <input
                          type="password"
                          required={!isEditMode}
                          value={formData.password}
                          onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                          className="w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:focus:border-blue-400 transition-all"
                          placeholder="••••••••"
                          disabled={isSubmitting}
                        />
                      </div>
                    )}
                  </div>

                  {/* Third Row - Role */}
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2.5">
                      User Role <span className="text-red-500">*</span>
                    </label>
                    <Dropdown
                      options={[
                        { label: "Support", value: "support" },
                        { label: "SuperAdmin", value: "superadmin" },
                      ]}
                      value={formData.role}
                      onChange={(val) => setFormData({ ...formData, role: val as string })}
                      placeholder="Select role..."
                      required
                      disabled={isSubmitting}
                      searchable={false}
                    />
                  </div>
                </form>
              </div>

              {/* Footer - Fixed */}
              <div className="flex-shrink-0 border-t-2 border-gray-100 dark:border-gray-700/50 bg-gradient-to-br from-slate-50 to-white dark:from-gray-700/20 dark:to-gray-800 px-7 py-6 flex items-center justify-end gap-4 rounded-b-2xl">
                <button
                  type="button"
                  onClick={() => {
                    setIsCreateModalOpen(false);
                    setIsEditMode(false);
                    setSelectedUser(null);
                    resetForm();
                  }}
                  className="px-6 py-2.5 border-2 border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-700/50 font-semibold transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed hover:border-gray-400 dark:hover:border-gray-500"
                  disabled={isSubmitting}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  form="createUserForm"
                  className="px-8 py-2.5 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white rounded-xl font-semibold transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed shadow-lg hover:shadow-xl hover:scale-105 focus:ring-2 focus:ring-blue-500/50"
                  disabled={isSubmitting}
                >
                  {isSubmitting ? "Saving..." : isEditMode ? "Update User" : "Create User"}
                </button>
              </div>
            </div>
          </div>,
          document.body
        )}

      {/* Confirmation Modal */}
      {confirmModal.isOpen &&
        createPortal(
          <div className="fixed inset-0 bg-black/50 dark:bg-black/70 flex items-center justify-center z-50 p-4">
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl max-w-sm w-full p-6 space-y-4">
              <div className="flex items-center gap-3">
                <div
                  className={`flex items-center justify-center w-12 h-12 rounded-full ${
                    confirmModal.type === "delete"
                      ? "bg-red-100 dark:bg-red-900/30"
                      : "bg-yellow-100 dark:bg-yellow-900/30"
                  }`}
                >
                  <Trash2
                    className={`${
                      confirmModal.type === "delete" ? "text-red-600" : "text-yellow-600"
                    }`}
                    size={24}
                  />
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900 dark:text-white">
                    {confirmModal.type === "delete"
                      ? "Delete User"
                      : confirmModal.type === "deactivate"
                      ? "Deactivate User"
                      : "Activate User"}
                  </h3>
                  <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                    {confirmModal.userName}
                  </p>
                </div>
              </div>

              <p className="text-sm text-gray-700 dark:text-gray-300">
                {confirmModal.type === "delete"
                  ? "This action cannot be undone. The user will be permanently deleted."
                  : confirmModal.type === "deactivate"
                  ? "The user will be unable to access the platform."
                  : "The user will be able to access the platform again."}
              </p>

              <div className="flex gap-3 pt-4">
                <button
                  onClick={() =>
                    setConfirmModal({
                      isOpen: false,
                      type: null,
                      userId: null,
                      userName: null,
                    })
                  }
                  className="flex-1 px-4 py-2 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 font-medium transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={
                    confirmModal.type === "delete"
                      ? handleConfirmDelete
                      : handleConfirmStatusChange
                  }
                  className={`flex-1 px-4 py-2 text-white rounded-lg font-medium transition-colors ${
                    confirmModal.type === "delete"
                      ? "bg-red-600 hover:bg-red-700"
                      : "bg-yellow-600 hover:bg-yellow-700"
                  }`}
                >
                  {confirmModal.type === "delete"
                    ? "Delete"
                    : confirmModal.type === "deactivate"
                    ? "Deactivate"
                    : "Activate"}
                </button>
              </div>
            </div>
          </div>,
          document.body
        )}
    </div>
  );
}