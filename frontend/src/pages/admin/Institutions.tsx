import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Plus, ChevronDown, ChevronUp, Trash2, Eye, Edit2, Search, Power, Users } from "lucide-react";
import { apiClient } from "@services/apiClient";
import { toast } from "sonner";
import { CreateInstitutionModal, CreateInstitutionData } from "@components/CreateInstitutionModal";
import { InstitutionDetailModal } from "@components/InstitutionDetailModal";
import { ReAuthModal } from "@components/ReAuthModal";
import { Tooltip } from "@components/Tooltip";
import { useCriticalAction } from "@hooks/useCriticalAction";

interface Institution {
  id: string;
  name: string;
  slug?: string;
  platform_subdomain?: string;
  subdomain: string;
  email?: string;
  phone?: string;
  logo_url?: string;
  color_primary?: string;
  color_secondary?: string;
  website_url?: string;
  city?: string;
  state?: string;
  country?: string;
  address?: string;
  institution_type?: string;
  description?: string;
  established_year?: number;
  subscription_id?: string;
  subscription_tier?: string;
  subscription_status?: string;
  subscription_start_date?: string;
  subscription_end_date?: string;
  max_students?: number;
  max_courses?: number;
  tenant_db_name?: string;
  tenant_db_host?: string;
  tenant_db_port?: number;
  tenant_db_user?: string;
  tenant_db_password?: string;
  is_active: boolean;
  created_at: string;
  updated_at?: string;
}

type SortField = "name" | "created_at";
type SortOrder = "asc" | "desc";

/**
 * SuperAdminInstitutions - Professional institution management page with table, modals, and CRUD operations
 */
export function SuperAdminInstitutions() {
  const navigate = useNavigate();
  const { triggerAction, isReAuthOpen, handleReAuthSuccess, handleReAuthCancel, userEmail } = useCriticalAction();
  
  const [institutions, setInstitutions] = useState<Institution[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedRows, setSelectedRows] = useState<Set<string>>(new Set());
  const [sortConfig, setSortConfig] = useState<{ field: SortField; order: SortOrder }>({
    field: "created_at",
    order: "desc",
  });
  const [searchTerm, setSearchTerm] = useState("");
  const [filterStatus, setFilterStatus] = useState<"all" | "active" | "inactive">("all");

  // Modal states
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [selectedInstitution, setSelectedInstitution] = useState<Institution | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Confirmation modal states
  const [confirmModal, setConfirmModal] = useState<{
    isOpen: boolean;
    type: "delete" | "deactivate" | "activate" | null;
    institutionId: string | null;
    institutionName: string | null;
  }>({
    isOpen: false,
    type: null,
    institutionId: null,
    institutionName: null,
  });

  useEffect(() => {
    fetchInstitutions();
  }, []);

  const fetchInstitutions = async () => {
    try {
      setLoading(true);
      const response = await apiClient.get<Institution[]>("/institutions");

      if (response.success && Array.isArray(response.data)) {
        setInstitutions(response.data);
      }
    } catch (err) {
      toast.error("Failed to load institutions");
    } finally {
      setLoading(false);
    }
  };

  const fetchInstitutionForEdit = async (id: string) => {
    try {
      const response = await apiClient.get<Institution>(`/institutions/${id}`);

      if (response.success && response.data) {
        setSelectedInstitution(response.data);
        setIsEditMode(true);
        setIsCreateModalOpen(true);
      } else {
        toast.error("Failed to load institution details");
      }
    } catch (err) {
      toast.error("Failed to load institution details");
    }
  };

  const handleCreateInstitution = async (data: CreateInstitutionData) => {
    if (!isEditMode) {
      // For NEW institution creation, require ReAuth first
      await triggerAction({
        type: "create",
        itemName: data.name,
        onConfirm: async () => {
          await performCreateInstitution(data);
        },
      });
    } else {
      // For EDIT, proceed directly without ReAuth
      await performCreateInstitution(data);
    }
  };

  const performCreateInstitution = async (data: CreateInstitutionData) => {
    try {
      setIsSubmitting(true);
      
      if (isEditMode && selectedInstitution) {
        // Edit existing institution
        const response = await apiClient.put(`/institutions/${selectedInstitution.id}`, data);
        if (response.success) {
          toast.success("Institution updated successfully");
          setIsCreateModalOpen(false);
          setIsEditMode(false);
          setSelectedInstitution(null);
          await fetchInstitutions();
        } else {
          const errorMsg = typeof response.error === "string" ? response.error : (response.error as any)?.message || "Failed to update institution";
          toast.error(errorMsg);
        }
      } else {
        // Create new institution
        const response = await apiClient.post("/institutions", data);
        if (response.success) {
          toast.success("Institution created successfully");
          setIsCreateModalOpen(false);
          await fetchInstitutions();
        } else {
          const errorMsg = typeof response.error === "string" ? response.error : (response.error as any)?.message || "Failed to create institution";
          toast.error(errorMsg);
        }
      }
    } catch (err: any) {
      toast.error(err.message || (isEditMode ? "Failed to update institution" : "Failed to create institution"));
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteInstitution = (id: string, institutionName: string) => {
    setConfirmModal({
      isOpen: true,
      type: "delete",
      institutionId: id,
      institutionName,
    });
  };

  const handleConfirmDelete = async () => {
    if (!confirmModal.institutionId) return;

    const institutionName = confirmModal.institutionName || "Institution";
    const institutionId = confirmModal.institutionId;

    try {
      setConfirmModal({
        isOpen: false,
        type: null,
        institutionId: null,
        institutionName: null,
      });

      // Require ReAuth for deletion
      await triggerAction({
        type: "delete",
        itemName: institutionName,
        onConfirm: async () => {
          const response = await apiClient.delete(`/institutions/${institutionId}`);

          if (response.success) {
            toast.success("Institution deleted successfully");
            await fetchInstitutions();
          } else {
            toast.error("Failed to delete institution");
          }
        },
      });
    } catch (err) {
      toast.error("Failed to delete institution");
    }
  };

  const handleDeleteMultiple = async () => {
    if (selectedRows.size === 0) return;

    const confirmMsg = `Delete ${selectedRows.size} institution${selectedRows.size !== 1 ? "s" : ""}? This action cannot be undone.`;
    if (!confirm(confirmMsg)) return;

    try {
      const deletePromises = Array.from(selectedRows).map((id) =>
        apiClient.delete(`/institutions/${id}`)
      );

      const results = await Promise.all(deletePromises);
      const failedCount = results.filter((r) => !r.success).length;

      if (failedCount === 0) {
        toast.success(`${selectedRows.size} institution${selectedRows.size !== 1 ? "s" : ""} deleted successfully`);
        setSelectedRows(new Set());
        await fetchInstitutions();
      } else {
        toast.error(`Failed to delete ${failedCount} institution${failedCount !== 1 ? "s" : ""}`);
        await fetchInstitutions();
      }
    } catch (err: any) {
      toast.error("Failed to delete institutions");
    }
  };

  const handleDeactivateInstitution = (id: string, currentStatus: boolean, institutionName: string) => {
    setConfirmModal({
      isOpen: true,
      type: currentStatus ? "deactivate" : "activate",
      institutionId: id,
      institutionName,
    });
  };

  const handleConfirmDeactivate = async () => {
    if (!confirmModal.institutionId) return;

    try {
      const response = await apiClient.put(`/institutions/${confirmModal.institutionId}`, {
        is_active: confirmModal.type === "activate",
      });

      if (response.success) {
        toast.success(
          `Institution ${confirmModal.type === "activate" ? "activated" : "deactivated"} successfully`
        );
        await fetchInstitutions();
      } else {
        toast.error("Failed to update institution status");
      }
    } catch (err: any) {
      toast.error(err.message || "Failed to update institution status");
    } finally {
      setConfirmModal({
        isOpen: false,
        type: null,
        institutionId: null,
        institutionName: null,
      });
    }
  };

  const handleViewDetails = (institution: Institution) => {
    setSelectedInstitution(institution);
    setIsDetailModalOpen(true);
  };

  // Filter and search
  const filteredInstitutions = institutions.filter((inst) => {
    const matchesSearch =
      inst.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (inst.platform_subdomain || inst.subdomain).toLowerCase().includes(searchTerm.toLowerCase()) ||
      inst.slug?.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesStatus =
      filterStatus === "all" ||
      (filterStatus === "active" && inst.is_active) ||
      (filterStatus === "inactive" && !inst.is_active);

    return matchesSearch && matchesStatus;
  });

  // Sort
  const sortedInstitutions = [...filteredInstitutions].sort((a, b) => {
    let aValue: string = "";
    let bValue: string = "";

    if (sortConfig.field === "name") {
      aValue = a.name;
      bValue = b.name;
    } else if (sortConfig.field === "created_at") {
      aValue = a.created_at;
      bValue = b.created_at;
    }

    if (sortConfig.order === "asc") {
      return String(aValue).localeCompare(String(bValue));
    }
    return String(bValue).localeCompare(String(aValue));
  });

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

  const toggleSelectAll = () => {
    if (selectedRows.size === sortedInstitutions.length) {
      setSelectedRows(new Set());
    } else {
      setSelectedRows(new Set(sortedInstitutions.map((i) => i.id)));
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
          <p className="text-gray-600 dark:text-gray-400">Loading institutions...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Institutions</h1>
          <p className="text-gray-600 dark:text-gray-400 mt-1">
            Manage all educational institutions on the platform
          </p>
        </div>
        <button
          onClick={() => setIsCreateModalOpen(true)}
          className="flex items-center gap-2 px-4 py-2.5 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white rounded-lg font-medium text-sm transition-all duration-200 whitespace-nowrap"
        >
          <Plus size={18} />
          New Institution
        </button>
      </div>

      {/* Filters and Search */}
      <div className="flex flex-col lg:flex-row gap-4">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
          <input
            type="text"
            placeholder="Search by name, subdomain, or slug..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
        </div>
        <div className="flex gap-2 flex-wrap">
          <button
            onClick={() => setFilterStatus("all")}
            className={`px-3 py-2.5 rounded-lg font-medium text-sm transition-all duration-200 whitespace-nowrap ${
              filterStatus === "all"
                ? "bg-blue-600 text-white"
                : "text-gray-700 dark:text-gray-300 border border-gray-300 dark:border-gray-600 hover:bg-gray-100 dark:hover:bg-gray-700"
            }`}
          >
            All Status
          </button>
          <button
            onClick={() => setFilterStatus("active")}
            className={`px-3 py-2.5 rounded-lg font-medium text-sm transition-all duration-200 whitespace-nowrap ${
              filterStatus === "active"
                ? "bg-green-600 text-white"
                : "text-gray-700 dark:text-gray-300 border border-gray-300 dark:border-gray-600 hover:bg-gray-100 dark:hover:bg-gray-700"
            }`}
          >
            Active
          </button>
          <button
            onClick={() => setFilterStatus("inactive")}
            className={`px-3 py-2.5 rounded-lg font-medium text-sm transition-all duration-200 whitespace-nowrap ${
              filterStatus === "inactive"
                ? "bg-gray-600 text-white"
                : "text-gray-700 dark:text-gray-300 border border-gray-300 dark:border-gray-600 hover:bg-gray-100 dark:hover:bg-gray-700"
            }`}
          >
            Inactive
          </button>
        </div>
      </div>

      {/* Selected Count */}
      {selectedRows.size > 0 && (
        <div className="flex items-center justify-between bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-900/40 rounded-lg p-4">
          <span className="text-sm font-medium text-blue-900 dark:text-blue-200">
            {selectedRows.size} institution{selectedRows.size !== 1 ? "s" : ""} selected
          </span>
          <div className="flex items-center gap-3">
            <button
              onClick={() => setSelectedRows(new Set())}
              className="text-sm text-blue-600 dark:text-blue-400 hover:underline"
            >
              Clear selection
            </button>
            <button
              onClick={handleDeleteMultiple}
              className="flex items-center gap-2 px-3 py-1.5 bg-red-600 hover:bg-red-700 text-white rounded-lg font-medium text-sm transition-all duration-200"
            >
              <Trash2 size={16} />
              Delete Selected
            </button>
          </div>
        </div>
      )}

      {/* Table - Responsive */}
      <div className="overflow-x-auto border border-gray-200 dark:border-gray-700 rounded-lg">
        <table className="w-full">
          {/* Table Header */}
          <thead className="bg-gray-50 dark:bg-gray-700/50 border-b border-gray-200 dark:border-gray-700">
            <tr>
              {/* Checkbox Column */}
              <th className="px-4 py-3 text-left w-12">
                <input
                  type="checkbox"
                  checked={selectedRows.size === sortedInstitutions.length && sortedInstitutions.length > 0}
                  onChange={toggleSelectAll}
                  className="rounded border-gray-300 dark:border-gray-600 text-blue-600 focus:ring-blue-500"
                />
              </th>

              {/* Institution Name + Logo Column */}
              <th className="px-4 py-3 text-left">
                <button
                  onClick={() => handleSort("name")}
                  className="flex items-center gap-2 text-xs font-semibold text-gray-700 dark:text-gray-300 uppercase tracking-wider hover:text-gray-900 dark:hover:text-white transition-colors"
                >
                  Institution
                  <SortIcon field="name" />
                </button>
              </th>

              {/* Address Column - Tablet + Desktop */}
              <th className="hidden md:table-cell px-4 py-3 text-left text-xs font-semibold text-gray-700 dark:text-gray-300 uppercase tracking-wider">
                Email
              </th>

              {/* Institution Type Column - Desktop only */}
              <th className="hidden lg:table-cell px-4 py-3 text-left text-xs font-semibold text-gray-700 dark:text-gray-300 uppercase tracking-wider">
                Type
              </th>

              {/* Subscription Column - Desktop only */}
              <th className="hidden lg:table-cell px-4 py-3 text-left text-xs font-semibold text-gray-700 dark:text-gray-300 uppercase tracking-wider">
                Subscription
              </th>

              {/* Status Column */}
              <th className="px-4 py-3 text-left text-xs font-semibold text-gray-700 dark:text-gray-300 uppercase tracking-wider">
                Status
              </th>

              {/* Actions Column */}
              <th className="px-4 py-3 text-right text-xs font-semibold text-gray-700 dark:text-gray-300 uppercase tracking-wider">
                Actions
              </th>
            </tr>
          </thead>

          {/* Table Body */}
          <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
            {sortedInstitutions.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-4 py-8 text-center text-gray-600 dark:text-gray-400">
                  <p className="text-sm">No institutions found</p>
                </td>
              </tr>
            ) : (
              sortedInstitutions.map((inst, idx) => (
                <tr
                  key={inst.id}
                  className={`transition-colors ${
                    selectedRows.has(inst.id)
                      ? "bg-blue-50 dark:bg-blue-900/20"
                      : idx % 2 === 0
                      ? "bg-white dark:bg-gray-800/50"
                      : "bg-gray-50 dark:bg-gray-800"
                  } hover:bg-gray-100 dark:hover:bg-gray-700/50`}
                >
                  {/* Checkbox */}
                  <td className="px-4 py-3">
                    <input
                      type="checkbox"
                      checked={selectedRows.has(inst.id)}
                      onChange={() => toggleSelectRow(inst.id)}
                      className="rounded border-gray-300 dark:border-gray-600 text-blue-600 focus:ring-blue-500"
                    />
                  </td>

                  {/* Institution Name + Logo */}
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      {inst.logo_url ? (
                        <img
                          src={inst.logo_url}
                          alt={inst.name}
                          className="w-10 h-10 rounded-lg object-cover bg-gray-200 dark:bg-gray-700"
                        />
                      ) : (
                        <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-gray-300 to-gray-400 dark:from-gray-600 dark:to-gray-700 flex items-center justify-center">
                          <span className="text-xs font-bold text-gray-600 dark:text-gray-300">
                            {inst.name.charAt(0).toUpperCase()}
                          </span>
                        </div>
                      )}
                      <div className="flex flex-col gap-1">
                        <span className="font-medium text-gray-900 dark:text-white text-sm">
                          {inst.name}
                        </span>
                        <span className="text-xs text-gray-600 dark:text-gray-400">
                          {inst.subdomain || inst.platform_subdomain}.localhost
                        </span>
                        {/* Mobile: Show email and type */}
                        <div className="md:hidden flex flex-col gap-1 mt-1">
                          {inst.email && (
                            <span className="text-xs text-blue-600 dark:text-blue-400 truncate">
                              {inst.email}
                            </span>
                          )}
                          {inst.institution_type && (
                            <span className="text-xs inline-block bg-purple-100 dark:bg-purple-900/30 text-purple-800 dark:text-purple-300 px-2 py-0.5 rounded w-fit">
                              {inst.institution_type}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  </td>

                  {/* Address - Tablet + Desktop */}
                  <td className="hidden md:table-cell px-4 py-3">
                    <div className="text-sm text-gray-900 dark:text-white">
                      {inst.email ? (
                        <a href={`mailto:${inst.email}`} className="text-blue-600 dark:text-blue-400 hover:underline break-all">
                          {inst.email}
                        </a>
                      ) : (
                        <span className="text-gray-500 dark:text-gray-400">—</span>
                      )}
                    </div>
                  </td>

                  {/* Institution Type - Desktop only */}
                  <td className="hidden lg:table-cell px-4 py-3">
                    <div className="text-sm text-gray-900 dark:text-white">
                      {inst.institution_type ? (
                        <span className="inline-flex px-2 py-1 bg-purple-100 dark:bg-purple-900/30 text-purple-800 dark:text-purple-300 rounded-lg text-xs font-medium">
                          {inst.institution_type}
                        </span>
                      ) : (
                        <span className="text-gray-500 dark:text-gray-400">—</span>
                      )}
                    </div>
                  </td>

                  {/* Subscription - Desktop only */}
                  <td className="hidden lg:table-cell px-4 py-3">
                    <div className="text-sm text-gray-900 dark:text-white">
                      {inst.subscription_tier ? (
                        <span className="inline-flex px-2 py-1 bg-amber-100 dark:bg-amber-900/30 text-amber-800 dark:text-amber-300 rounded-lg text-xs font-medium capitalize">
                          {inst.subscription_tier}
                        </span>
                      ) : (
                        <span className="text-gray-500 dark:text-gray-400">—</span>
                      )}
                    </div>
                  </td>

                  {/* Status */}
                  <td className="px-4 py-3">
                    <span
                      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium ${
                        inst.is_active
                          ? "bg-green-100 dark:bg-green-900/30 text-green-800 dark:text-green-300"
                          : "bg-gray-100 dark:bg-gray-700 text-gray-800 dark:text-gray-300"
                      }`}
                    >
                      <span
                        className={`w-2 h-2 rounded-full ${
                          inst.is_active ? "bg-green-600" : "bg-gray-400"
                        }`}
                      />
                      {inst.is_active ? "Active" : "Inactive"}
                    </span>
                  </td>

                  {/* Actions */}
                  <td className="px-4 py-3">
                    <div className="flex items-center justify-end gap-2">
                      <Tooltip content="View Details">
                        <button
                          onClick={() => handleViewDetails(inst)}
                          className="p-2 text-blue-600 dark:text-blue-400 hover:bg-blue-100 dark:hover:bg-blue-900/30 rounded-lg transition-colors"
                        >
                          <Eye size={16} />
                        </button>
                      </Tooltip>
                      <Tooltip content="Manage Users">
                        <button
                          onClick={() => navigate(`/institutions/${inst.id}/users`)}
                          className="p-2 text-indigo-600 dark:text-indigo-400 hover:bg-indigo-100 dark:hover:bg-indigo-900/30 rounded-lg transition-colors"
                        >
                          <Users size={16} />
                        </button>
                      </Tooltip>
                      <Tooltip content="Edit Institution">
                        <button
                          onClick={() => fetchInstitutionForEdit(inst.id)}
                          className="p-2 text-orange-600 dark:text-orange-400 hover:bg-orange-100 dark:hover:bg-orange-900/30 rounded-lg transition-colors"
                        >
                          <Edit2 size={16} />
                        </button>
                      </Tooltip>
                      <Tooltip content={inst.is_active ? "Deactivate Institution" : "Activate Institution"}>
                        <button
                          onClick={() => handleDeactivateInstitution(inst.id, inst.is_active, inst.name)}
                          className={`p-2 rounded-lg transition-colors ${
                            inst.is_active
                              ? "text-yellow-600 dark:text-yellow-400 hover:bg-yellow-100 dark:hover:bg-yellow-900/30"
                              : "text-green-600 dark:text-green-400 hover:bg-green-100 dark:hover:bg-green-900/30"
                          }`}
                        >
                          <Power size={16} />
                        </button>
                      </Tooltip>
                      <Tooltip content="Delete Institution">
                        <button
                          onClick={() => handleDeleteInstitution(inst.id, inst.name)}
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
        Showing <span className="font-medium">{sortedInstitutions.length}</span> of{" "}
        <span className="font-medium">{institutions.length}</span> institutions
      </div>

      {/* Modals */}
      <CreateInstitutionModal
        isOpen={isCreateModalOpen}
        onClose={() => {
          setIsCreateModalOpen(false);
          setIsEditMode(false);
          setSelectedInstitution(null);
        }}
        onSubmit={handleCreateInstitution}
        isSubmitting={isSubmitting}
        initialData={selectedInstitution ? {
          name: selectedInstitution.name,
          slug: selectedInstitution.slug,
          description: selectedInstitution.description,
          country: selectedInstitution.country,
          state: selectedInstitution.state,
          city: selectedInstitution.city,
          address: selectedInstitution.address,
          institution_type: selectedInstitution.institution_type,
          domain_type: selectedInstitution.platform_subdomain ? "platform" : "custom",
          platform_subdomain: selectedInstitution.platform_subdomain || selectedInstitution.subdomain || "",
          custom_domain: "",
          email: selectedInstitution.email,
          phone: selectedInstitution.phone,
          website_url: selectedInstitution.website_url,
          subscription_tier: selectedInstitution.subscription_tier || "free",
          subscription_status: selectedInstitution.subscription_status || "active",
          subscription_start_date: selectedInstitution.subscription_start_date || "",
          subscription_end_date: selectedInstitution.subscription_end_date || "",
          max_students: selectedInstitution.max_students,
          max_courses: selectedInstitution.max_courses,
          logo_url: selectedInstitution.logo_url || "",
          color_primary: selectedInstitution.color_primary || "#2563eb",
        } : undefined}
        isEditMode={isEditMode}
      />

      {selectedInstitution && (
        <InstitutionDetailModal
          isOpen={isDetailModalOpen}
          institution={selectedInstitution}
          onClose={() => {
            setIsDetailModalOpen(false);
            setSelectedInstitution(null);
          }}
        />
      )}

      {/* Confirmation Modal */}
      {confirmModal.isOpen && (
        <div className="fixed inset-0 bg-black/50 dark:bg-black/70 flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl max-w-sm w-full p-6 space-y-4">
            <div className="flex items-center gap-3">
              {confirmModal.type === "delete" ? (
                <div className="flex items-center justify-center w-12 h-12 rounded-full bg-red-100 dark:bg-red-900/30">
                  <Trash2 className="text-red-600 dark:text-red-400" size={24} />
                </div>
              ) : confirmModal.type === "deactivate" ? (
                <div className="flex items-center justify-center w-12 h-12 rounded-full bg-yellow-100 dark:bg-yellow-900/30">
                  <Power className="text-yellow-600 dark:text-yellow-400" size={24} />
                </div>
              ) : (
                <div className="flex items-center justify-center w-12 h-12 rounded-full bg-green-100 dark:bg-green-900/30">
                  <Power className="text-green-600 dark:text-green-400" size={24} />
                </div>
              )}
              <div>
                <h3 className="font-semibold text-gray-900 dark:text-white">
                  {confirmModal.type === "delete"
                    ? "Delete Institution"
                    : confirmModal.type === "deactivate"
                    ? "Deactivate Institution"
                    : "Activate Institution"}
                </h3>
                <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                  {confirmModal.institutionName}
                </p>
              </div>
            </div>

            <p className="text-sm text-gray-700 dark:text-gray-300">
              {confirmModal.type === "delete"
                ? "This action cannot be undone. All institution data will be permanently deleted."
                : confirmModal.type === "deactivate"
                ? "Deactivated institutions will still appear in the list but will be unavailable to users."
                : "Activate this institution so users can access it again."}
            </p>

            <div className="flex gap-3 pt-4">
              <button
                onClick={() =>
                  setConfirmModal({
                    isOpen: false,
                    type: null,
                    institutionId: null,
                    institutionName: null,
                  })
                }
                className="flex-1 px-4 py-2.5 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 font-medium transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={
                  confirmModal.type === "delete"
                    ? handleConfirmDelete
                    : handleConfirmDeactivate
                }
                className={`flex-1 px-4 py-2.5 text-white rounded-lg font-medium transition-colors ${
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
        </div>
      )}

      {/* ReAuth Modal for Critical Actions */}
      <ReAuthModal
        isOpen={isReAuthOpen}
        email={userEmail}
        onSuccess={handleReAuthSuccess}
        onCancel={handleReAuthCancel}
      />
    </div>
  );
}
