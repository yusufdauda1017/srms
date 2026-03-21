import { AlertCircle, CheckCircle, Building2, Mail, Globe } from "lucide-react";
import { Modal } from "./Modal";

interface Institution {
  id: string;
  name: string;
  abbreviation?: string;
  platform_subdomain?: string;
  subdomain?: string;
  email?: string;
  phone?: string;
  website_url?: string;
  city?: string;
  state?: string;
  country?: string;
  logo_url?: string;
  color_primary?: string;
  subscription_tier?: string;
  subscription_status?: string;
  max_students?: number;
  max_courses?: number;
  is_active: boolean;
  created_at: string;
  updated_at?: string;
}

interface InstitutionDetailModalProps {
  isOpen: boolean;
  institution: Institution | null;
  onClose: () => void;
}

export function InstitutionDetailModal({ isOpen, institution, onClose }: InstitutionDetailModalProps) {
  if (!isOpen || !institution) return null;

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString() + " " + date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Institution Details"
      icon={<Building2 size={24} />}
      size="lg"
      footer={
        <>
          <button
            onClick={onClose}
            className="px-4 py-2.5 text-gray-700 dark:text-gray-300 border border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 font-medium text-sm transition-all duration-200"
          >
            Close
          </button>
          <button className="px-6 py-2.5 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white rounded-lg font-medium text-sm transition-all duration-200">
            Edit Institution
          </button>
        </>
      }
    >
      <div className="space-y-8">
        {/* Header with Logo and Status */}
        <div className="flex items-start gap-4 pb-6 border-b border-gray-200 dark:border-gray-700">
          {/* Logo */}
          <div className="flex-shrink-0">
            {institution.logo_url ? (
              <img
                src={institution.logo_url}
                alt={institution.name}
                className="w-20 h-20 rounded-lg object-cover bg-gray-200 dark:bg-gray-700 border-2 border-gray-300 dark:border-gray-600"
              />
            ) : (
              <div className="w-20 h-20 rounded-lg bg-gradient-to-br from-gray-300 to-gray-400 dark:from-gray-600 dark:to-gray-700 flex items-center justify-center border-2 border-gray-300 dark:border-gray-600">
                <Building2 className="text-gray-600 dark:text-gray-300" size={32} />
              </div>
            )}
          </div>

          {/* Header Info */}
          <div className="flex-1">
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
              {institution.name}
            </h2>
            <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
              {institution.platform_subdomain || institution.subdomain}.localhost
            </p>
            <div className="flex items-center gap-3 mt-3">
              <span
                className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold ${
                  institution.is_active
                    ? "bg-green-100 dark:bg-green-900/30 text-green-800 dark:text-green-400"
                    : "bg-gray-100 dark:bg-gray-700 text-gray-800 dark:text-gray-400"
                }`}
              >
                {institution.is_active ? (
                  <>
                    <CheckCircle size={14} />
                    Active
                  </>
                ) : (
                  <>
                    <AlertCircle size={14} />
                    Inactive
                  </>
                )}
              </span>
              {institution.subscription_tier && (
                <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-blue-100 dark:bg-blue-900/30 text-blue-800 dark:text-blue-400 capitalize">
                  {institution.subscription_tier}
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Basic Information */}
        <div>
          <h3 className="text-sm font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
            <span className="w-6 h-6 rounded-full bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center text-blue-600 dark:text-blue-400 text-xs font-bold">
              1
            </span>
            Basic Information
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pl-8">
            <div>
              <p className="text-xs font-medium text-gray-600 dark:text-gray-400 mb-2 uppercase tracking-wider">
                Name
              </p>
              <p className="text-sm text-gray-900 dark:text-white font-semibold">
                {institution.name}
              </p>
            </div>
            {institution.abbreviation && (
              <div>
                <p className="text-xs font-medium text-gray-600 dark:text-gray-400 mb-2 uppercase tracking-wider">
                  Abbreviation
                </p>
                <p className="text-sm text-gray-900 dark:text-white font-semibold">
                  {institution.abbreviation}
                </p>
              </div>
            )}
            <div>
              <p className="text-xs font-medium text-gray-600 dark:text-gray-400 mb-2 uppercase tracking-wider flex items-center gap-1">
                <Mail size={14} /> Email
              </p>
              <p className="text-sm text-gray-900 dark:text-white font-semibold">
                {institution.email || "—"}
              </p>
            </div>
            {institution.phone && (
              <div>
                <p className="text-xs font-medium text-gray-600 dark:text-gray-400 mb-2 uppercase tracking-wider">
                  Phone
                </p>
                <p className="text-sm text-gray-900 dark:text-white font-semibold">
                  {institution.phone}
                </p>
              </div>
            )}
            <div>
              <p className="text-xs font-medium text-gray-600 dark:text-gray-400 mb-2 uppercase tracking-wider">
                City
              </p>
              <p className="text-sm text-gray-900 dark:text-white font-semibold">
                {institution.city || "—"}
              </p>
            </div>
            <div>
              <p className="text-xs font-medium text-gray-600 dark:text-gray-400 mb-2 uppercase tracking-wider">
                State / Province
              </p>
              <p className="text-sm text-gray-900 dark:text-white font-semibold">
                {institution.state || "—"}
              </p>
            </div>
            <div>
              <p className="text-xs font-medium text-gray-600 dark:text-gray-400 mb-2 uppercase tracking-wider">
                Country
              </p>
              <p className="text-sm text-gray-900 dark:text-white font-semibold">
                {institution.country || "—"}
              </p>
            </div>
          </div>
        </div>

        {/* Domain Setup */}
        <div>
          <h3 className="text-sm font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
            <span className="w-6 h-6 rounded-full bg-purple-100 dark:bg-purple-900/30 flex items-center justify-center text-purple-600 dark:text-purple-400 text-xs font-bold">
              2
            </span>
            Domain Setup
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pl-8">
            <div>
              <p className="text-xs font-medium text-gray-600 dark:text-gray-400 mb-2 uppercase tracking-wider">
                Subdomain
              </p>
              <div className="bg-gray-100 dark:bg-gray-700/50 rounded-lg p-3 font-mono text-sm text-gray-900 dark:text-white border border-gray-300 dark:border-gray-600">
                {institution.platform_subdomain || institution.subdomain}.localhost
              </div>
            </div>
            {institution.website_url && (
              <div>
                <p className="text-xs font-medium text-gray-600 dark:text-gray-400 mb-2 uppercase tracking-wider flex items-center gap-1">
                  <Globe size={14} /> Website
                </p>
                <a
                  href={institution.website_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-blue-600 dark:text-blue-400 hover:underline text-sm break-all"
                >
                  {institution.website_url}
                </a>
              </div>
            )}
          </div>
        </div>

        {/* Database & Subscription */}
        <div>
          <h3 className="text-sm font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
            <span className="w-6 h-6 rounded-full bg-orange-100 dark:bg-orange-900/30 flex items-center justify-center text-orange-600 dark:text-orange-400 text-xs font-bold">
              3
            </span>
            Database & Subscription
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pl-8">
            {institution.subscription_tier && (
              <div>
                <p className="text-xs font-medium text-gray-600 dark:text-gray-400 mb-2 uppercase tracking-wider">
                  Subscription Tier
                </p>
                <p className="text-sm text-gray-900 dark:text-white font-semibold capitalize bg-blue-50 dark:bg-blue-900/20 px-3 py-2 rounded-lg border border-blue-200 dark:border-blue-700">
                  {institution.subscription_tier}
                </p>
              </div>
            )}
            {institution.subscription_status && (
              <div>
                <p className="text-xs font-medium text-gray-600 dark:text-gray-400 mb-2 uppercase tracking-wider">
                  Subscription Status
                </p>
                <p className="text-sm text-gray-900 dark:text-white font-semibold capitalize">
                  {institution.subscription_status}
                </p>
              </div>
            )}
            {(institution.max_students || institution.max_courses) && (
              <>
                <div>
                  <p className="text-xs font-medium text-gray-600 dark:text-gray-400 mb-2 uppercase tracking-wider">
                    Max Students
                  </p>
                  <p className="text-sm text-gray-900 dark:text-white font-semibold">
                    {institution.max_students || "—"}
                  </p>
                </div>
                <div>
                  <p className="text-xs font-medium text-gray-600 dark:text-gray-400 mb-2 uppercase tracking-wider">
                    Max Courses
                  </p>
                  <p className="text-sm text-gray-900 dark:text-white font-semibold">
                    {institution.max_courses || "—"}
                  </p>
                </div>
              </>
            )}
          </div>
        </div>

        {/* Branding (if logo and colors exist) */}
        {(institution.logo_url || institution.color_primary) && (
          <div>
            <h3 className="text-sm font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
              <span className="w-6 h-6 rounded-full bg-pink-100 dark:bg-pink-900/30 flex items-center justify-center text-pink-600 dark:text-pink-400 text-xs font-bold">
                4
              </span>
              Branding
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pl-8">
              {institution.logo_url && (
                <div>
                  <p className="text-xs font-medium text-gray-600 dark:text-gray-400 mb-3 uppercase tracking-wider">
                    Logo
                  </p>
                  <img
                    src={institution.logo_url}
                    alt="Logo"
                    className="w-12 h-12 rounded-lg object-cover bg-gray-200 dark:bg-gray-700 border border-gray-300 dark:border-gray-600"
                  />
                </div>
              )}
              {institution.color_primary && (
                <div>
                  <p className="text-xs font-medium text-gray-600 dark:text-gray-400 mb-3 uppercase tracking-wider">
                    Primary Color
                  </p>
                  <div className="flex items-center gap-3">
                    <div
                      className="w-12 h-12 rounded-lg border-2 border-gray-300 dark:border-gray-600"
                      style={{ backgroundColor: institution.color_primary }}
                    />
                    <p className="text-sm font-mono text-gray-900 dark:text-white">
                      {institution.color_primary}
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Metadata */}
        <div className="border-t border-gray-200 dark:border-gray-700 pt-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <p className="text-xs font-medium text-gray-600 dark:text-gray-400 mb-2 uppercase tracking-wider">
                Created
              </p>
              <p className="text-sm text-gray-900 dark:text-white font-semibold">
                {formatDate(institution.created_at)}
              </p>
            </div>
            {institution.updated_at && (
              <div>
                <p className="text-xs font-medium text-gray-600 dark:text-gray-400 mb-2 uppercase tracking-wider">
                  Last Updated
                </p>
                <p className="text-sm text-gray-900 dark:text-white font-semibold">
                  {formatDate(institution.updated_at)}
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </Modal>
  );
}
