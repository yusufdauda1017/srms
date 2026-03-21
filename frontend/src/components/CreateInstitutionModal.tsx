import { useState, useRef, useEffect } from "react";
import { Building2, AlertCircle, Upload, X } from "lucide-react";
import { Modal } from "./Modal";
import { Dropdown, type DropdownOption } from "./Dropdown";
import { DatePicker } from "./DatePicker";
import { LGAS_BY_STATE } from "@/data/lgas";

interface CreateInstitutionModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: CreateInstitutionData) => Promise<void>;
  isSubmitting?: boolean;
  initialData?: Partial<CreateInstitutionData>;
  isEditMode?: boolean;
}

export interface CreateInstitutionData {
  name: string;
  slug: string;
  description: string;
  country: string;
  state: string;
  city: string;
  address: string;
  institution_type: string;
  domain_type: "platform" | "custom";
  platform_subdomain: string;
  custom_domain: string;
  email: string;
  phone: string;
  website_url: string;
  subscription_tier: string;
  subscription_status: string;
  subscription_start_date: string;
  subscription_end_date: string;
  max_students: number;
  max_courses: number;
  logo_url: string;
  color_primary: string;
}

// Geographic data - fetched from API
// Fallback data for offline use or loading state
const DEFAULT_COUNTRIES: DropdownOption[] = [
  { label: "Nigeria", value: "Nigeria" },
  { label: "Ghana", value: "Ghana" },
  { label: "Kenya", value: "Kenya" },
  { label: "South Africa", value: "South Africa" },
  { label: "United States", value: "United States" },
  { label: "United Kingdom", value: "United Kingdom" },
  { label: "Canada", value: "Canada" },
];

const INSTITUTION_TYPES: DropdownOption[] = [
  { label: "University", value: "University" },
  { label: "College", value: "College" },
  { label: "Polytechnic", value: "Polytechnic" },
  { label: "School", value: "School" },
  { label: "Training Center", value: "Training Center" },
];

const SUBSCRIPTION_TIERS: DropdownOption[] = [
  { label: "free", value: "free" },
  { label: "standard", value: "standard" },
  { label: "professional", value: "professional" },
  { label: "enterprise", value: "enterprise" },
];

const SUBSCRIPTION_STATUSES: DropdownOption[] = [
  { label: "Active", value: "active" },
  { label: "Suspended", value: "suspended" },
  { label: "Expired", value: "expired" },
];

const DOMAIN_TYPES: DropdownOption[] = [
  { label: "Platform Subdomain", value: "platform" },
  { label: "Custom Domain", value: "custom" },
];

/**
 * Fetch countries from REST Countries API
 */
async function fetchCountries(): Promise<DropdownOption[]> {
  try {
    const response = await fetch("https://restcountries.com/v3.1/all?fields=name,idd");
    if (!response.ok) throw new Error("Failed to fetch countries");
    
    const data = await response.json();
    const countries = (data as any[])
      .map((country: any) => ({
        label: country.name.common,
        value: country.name.common,
      }))
      .sort((a: DropdownOption, b: DropdownOption) => a.label.localeCompare(b.label));
    
    return countries;
  } catch (error) {
    console.warn("Failed to fetch countries from API, using defaults:", error);
    return DEFAULT_COUNTRIES;
  }
}

/**
 * Fetch states/regions for a country using geodb API
 * Falls back to manual mapping for major countries
 */
async function fetchStatesForCountry(
  countryName: string
): Promise<DropdownOption[]> {
  // Manual mapping for major countries with detailed state data
  const manualMapping: Record<string, DropdownOption[]> = {
    Nigeria: [
      { label: "Abia", value: "Abia" },
      { label: "Adamawa", value: "Adamawa" },
      { label: "Akwa Ibom", value: "Akwa Ibom" },
      { label: "Anambra", value: "Anambra" },
      { label: "Bauchi", value: "Bauchi" },
      { label: "Bayelsa", value: "Bayelsa" },
      { label: "Borno", value: "Borno" },
      { label: "Cross River", value: "Cross River" },
      { label: "Delta", value: "Delta" },
      { label: "Ebonyi", value: "Ebonyi" },
      { label: "Edo", value: "Edo" },
      { label: "Ekiti", value: "Ekiti" },
      { label: "Enugu", value: "Enugu" },
      { label: "Gombe", value: "Gombe" },
      { label: "Imo", value: "Imo" },
      { label: "Jigawa", value: "Jigawa" },
      { label: "Kaduna", value: "Kaduna" },
      { label: "Kano", value: "Kano" },
      { label: "Katsina", value: "Katsina" },
      { label: "Kebbi", value: "Kebbi" },
      { label: "Kogi", value: "Kogi" },
      { label: "Kwara", value: "Kwara" },
      { label: "Lagos", value: "Lagos" },
      { label: "Nasarawa", value: "Nasarawa" },
      { label: "Niger", value: "Niger" },
      { label: "Ogun", value: "Ogun" },
      { label: "Ondo", value: "Ondo" },
      { label: "Osun", value: "Osun" },
      { label: "Oyo", value: "Oyo" },
      { label: "Plateau", value: "Plateau" },
      { label: "Rivers", value: "Rivers" },
      { label: "Sokoto", value: "Sokoto" },
      { label: "Taraba", value: "Taraba" },
      { label: "Yobe", value: "Yobe" },
      { label: "Zamfara", value: "Zamfara" },
      { label: "Federal Capital Territory", value: "Federal Capital Territory" },
    ],
    Ghana: [
      { label: "Ashanti", value: "Ashanti" },
      { label: "Brong Ahafo", value: "Brong Ahafo" },
      { label: "Central", value: "Central" },
      { label: "Eastern", value: "Eastern" },
      { label: "Greater Accra", value: "Greater Accra" },
      { label: "Northern", value: "Northern" },
      { label: "Upper East", value: "Upper East" },
      { label: "Upper West", value: "Upper West" },
      { label: "Volta", value: "Volta" },
      { label: "Western", value: "Western" },
    ],
    "United States": [
      { label: "Alabama", value: "AL" },
      { label: "Alaska", value: "AK" },
      { label: "Arizona", value: "AZ" },
      { label: "Arkansas", value: "AR" },
      { label: "California", value: "CA" },
      { label: "Colorado", value: "CO" },
      { label: "Connecticut", value: "CT" },
      { label: "Delaware", value: "DE" },
      { label: "Florida", value: "FL" },
      { label: "Georgia", value: "GA" },
      { label: "Hawaii", value: "HI" },
      { label: "Idaho", value: "ID" },
      { label: "Illinois", value: "IL" },
      { label: "Indiana", value: "IN" },
      { label: "Iowa", value: "IA" },
      { label: "Kansas", value: "KS" },
      { label: "Kentucky", value: "KY" },
      { label: "Louisiana", value: "LA" },
      { label: "Maine", value: "ME" },
      { label: "Maryland", value: "MD" },
      { label: "Massachusetts", value: "MA" },
      { label: "Michigan", value: "MI" },
      { label: "Minnesota", value: "MN" },
      { label: "Mississippi", value: "MS" },
      { label: "Missouri", value: "MO" },
      { label: "Montana", value: "MT" },
      { label: "Nebraska", value: "NE" },
      { label: "Nevada", value: "NV" },
      { label: "New Hampshire", value: "NH" },
      { label: "New Jersey", value: "NJ" },
      { label: "New Mexico", value: "NM" },
      { label: "New York", value: "NY" },
      { label: "North Carolina", value: "NC" },
      { label: "North Dakota", value: "ND" },
      { label: "Ohio", value: "OH" },
      { label: "Oklahoma", value: "OK" },
      { label: "Oregon", value: "OR" },
      { label: "Pennsylvania", value: "PA" },
      { label: "Rhode Island", value: "RI" },
      { label: "South Carolina", value: "SC" },
      { label: "South Dakota", value: "SD" },
      { label: "Tennessee", value: "TN" },
      { label: "Texas", value: "TX" },
      { label: "Utah", value: "UT" },
      { label: "Vermont", value: "VT" },
      { label: "Virginia", value: "VA" },
      { label: "Washington", value: "WA" },
      { label: "West Virginia", value: "WV" },
      { label: "Wisconsin", value: "WI" },
      { label: "Wyoming", value: "WY" },
    ],
    "United Kingdom": [
      { label: "England", value: "England" },
      { label: "Scotland", value: "Scotland" },
      { label: "Wales", value: "Wales" },
      { label: "Northern Ireland", value: "Northern Ireland" },
    ],
    Canada: [
      { label: "Alberta", value: "AB" },
      { label: "British Columbia", value: "BC" },
      { label: "Manitoba", value: "MB" },
      { label: "New Brunswick", value: "NB" },
      { label: "Newfoundland and Labrador", value: "NL" },
      { label: "Northwest Territories", value: "NT" },
      { label: "Nova Scotia", value: "NS" },
      { label: "Nunavut", value: "NU" },
      { label: "Ontario", value: "ON" },
      { label: "Prince Edward Island", value: "PE" },
      { label: "Quebec", value: "QC" },
      { label: "Saskatchewan", value: "SK" },
      { label: "Yukon", value: "YT" },
    ],
    Kenya: [
      { label: "Baringo", value: "Baringo" },
      { label: "Bomet", value: "Bomet" },
      { label: "Bungoma", value: "Bungoma" },
      { label: "Busia", value: "Busia" },
      { label: "Elgeyo-Marakwet", value: "Elgeyo-Marakwet" },
      { label: "Embu", value: "Embu" },
      { label: "Garissa", value: "Garissa" },
      { label: "Homa Bay", value: "Homa Bay" },
      { label: "Isiolo", value: "Isiolo" },
      { label: "Kajiado", value: "Kajiado" },
      { label: "Kakamega", value: "Kakamega" },
      { label: "Kamba", value: "Kamba" },
      { label: "Kericho", value: "Kericho" },
      { label: "Kiambu", value: "Kiambu" },
      { label: "Kilifi", value: "Kilifi" },
      { label: "Kisii", value: "Kisii" },
      { label: "Kisumu", value: "Kisumu" },
      { label: "Kitui", value: "Kitui" },
      { label: "Kwale", value: "Kwale" },
      { label: "Lamu", value: "Lamu" },
      { label: "Machakos", value: "Machakos" },
      { label: "Makueni", value: "Makueni" },
      { label: "Mandera", value: "Mandera" },
      { label: "Marsabit", value: "Marsabit" },
      { label: "Meru", value: "Meru" },
      { label: "Migori", value: "Migori" },
      { label: "Mombasa", value: "Mombasa" },
      { label: "Murang'a", value: "Muranga" },
      { label: "Nairobi", value: "Nairobi" },
      { label: "Nakuru", value: "Nakuru" },
      { label: "Nandi", value: "Nandi" },
      { label: "Narok", value: "Narok" },
      { label: "Nyamira", value: "Nyamira" },
      { label: "Nyandarua", value: "Nyandarua" },
      { label: "Nyeri", value: "Nyeri" },
      { label: "Samburu", value: "Samburu" },
      { label: "Siaya", value: "Siaya" },
      { label: "Taita-Taveta", value: "Taita-Taveta" },
      { label: "Tana River", value: "Tana River" },
      { label: "Tharaka-Nithi", value: "Tharaka-Nithi" },
      { label: "Trans-Samburu", value: "Trans-Samburu" },
      { label: "Turkana", value: "Turkana" },
      { label: "Uasin Gishu", value: "Uasin Gishu" },
      { label: "Vihiga", value: "Vihiga" },
      { label: "Wajir", value: "Wajir" },
      { label: "West Pokot", value: "West Pokot" },
    ],
  };

  if (manualMapping[countryName]) {
    return manualMapping[countryName];
  }

  // For other countries, return empty array (user can enter manually via address field)
  return [];
}

// ===== Form Input Component (Outside main component to prevent re-creation on every render) =====
interface FormInputProps {
  label: string;
  name: keyof CreateInstitutionData;
  type?: string;
  placeholder?: string;
  required?: boolean;
  value: any;
  onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => void;
  hasError?: string;
  disabled?: boolean;
}

const FormInput = ({
  label,
  name,
  type = "text",
  placeholder,
  required = false,
  value,
  onChange,
  hasError,
  disabled = false,
}: FormInputProps) => (
  <div>
    <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
      {label}
      {required && <span className="text-red-500 ml-1">*</span>}
    </label>
    <div className="relative">
      <input
        type={type}
        name={name}
        value={String(value) || ""}
        onChange={onChange}
        placeholder={placeholder}
        disabled={disabled}
        autoComplete="off"
        className={`w-full px-4 py-2.5 rounded-lg border transition-all duration-200 text-sm ${
          hasError
            ? "border-red-500 dark:border-red-500 bg-red-50 dark:bg-red-900/20 text-gray-900 dark:text-white"
            : "border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        }`}
      />
      {hasError && (
        <AlertCircle className="absolute right-3 top-1/2 -translate-y-1/2 text-red-500" size={18} />
      )}
    </div>
    {hasError && (
      <p className="mt-1 text-xs text-red-600 dark:text-red-400">{hasError}</p>
    )}
  </div>
);

// ===== Form Textarea Component =====
interface FormTextareaProps {
  label: string;
  name: keyof CreateInstitutionData;
  placeholder?: string;
  value: any;
  onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => void;
  hasError?: string;
  disabled?: boolean;
}

const FormTextarea = ({
  label,
  name,
  placeholder,
  value,
  onChange,
  hasError,
  disabled = false,
}: FormTextareaProps) => (
  <div>
    <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
      {label}
    </label>
    <textarea
      name={name}
      value={String(value) || ""}
      onChange={onChange}
      placeholder={placeholder}
      disabled={disabled}
      autoComplete="off"
      rows={3}
      className="w-full px-4 py-2.5 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white text-sm transition-all duration-200 focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
    />
    {hasError && (
      <p className="mt-1 text-xs text-red-600 dark:text-red-400">{hasError}</p>
    )}
  </div>
);

// ===== Section Header Component =====
const SectionHeader = ({ number, title }: { number: number; title: string }) => (
  <div className="flex items-center gap-3 mb-4">
    <div className="flex items-center justify-center w-8 h-8 rounded-full bg-blue-600 text-white font-semibold text-sm">
      {number}
    </div>
    <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
      {title}
    </h3>
  </div>
);

export function CreateInstitutionModal({
  isOpen,
  onClose,
  onSubmit,
  isSubmitting = false,
  initialData = {},
  isEditMode = false,
}: CreateInstitutionModalProps) {
  // Dynamic geographic data from API
  const [countries, setCountries] = useState<DropdownOption[]>(DEFAULT_COUNTRIES);
  const [states, setStates] = useState<DropdownOption[]>([]);

  const [formData, setFormData] = useState<CreateInstitutionData>(() => ({
    name: initialData.name || "",
    slug: initialData.slug || "",
    description: initialData.description || "",
    country: initialData.country || "",
    state: initialData.state || "",
    city: initialData.city || "",
    address: initialData.address || "",
    institution_type: initialData.institution_type || "",
    domain_type: (initialData.custom_domain ? "custom" : "platform") as "platform" | "custom",
    platform_subdomain: initialData.platform_subdomain || "",
    custom_domain: initialData.custom_domain || "",
    email: initialData.email || "",
    phone: initialData.phone || "",
    website_url: initialData.website_url || "",
    subscription_tier: initialData.subscription_tier || "free",
    subscription_status: initialData.subscription_status || "active",
    subscription_start_date: initialData.subscription_start_date || new Date().toISOString().split("T")[0],
    subscription_end_date: initialData.subscription_end_date || "",
    max_students: initialData.max_students || 1000,
    max_courses: initialData.max_courses || 100,
    logo_url: initialData.logo_url || "",
    color_primary: initialData.color_primary || "#2563eb",
  }));

  const [errors, setErrors] = useState<Partial<Record<keyof CreateInstitutionData, string>>>({});
  const [logoPreview, setLogoPreview] = useState<string>(initialData?.logo_url || "");
  const fileInputRef = useRef<HTMLInputElement>(null);

  const resetForm = () => {
    setFormData({
      name: "",
      slug: "",
      description: "",
      country: "",
      state: "",
      city: "",
      address: "",
      institution_type: "",
      domain_type: "platform",
      platform_subdomain: "",
      custom_domain: "",
      email: "",
      phone: "",
      website_url: "",
      subscription_tier: "free",
      subscription_status: "active",
      subscription_start_date: new Date().toISOString().split("T")[0],
      subscription_end_date: "",
      max_students: 1000,
      max_courses: 100,
      logo_url: "",
      color_primary: "#2563eb",
    });
    setErrors({});
    setLogoPreview("");
  };

  // Fetch countries on component mount
  useEffect(() => {
    const loadCountries = async () => {
      const fetchedCountries = await fetchCountries();
      setCountries(fetchedCountries);
    };
    loadCountries();
  }, []);

  // Fetch states when country changes
  useEffect(() => {
    const loadStates = async () => {
      if (formData.country) {
        const fetchedStates = await fetchStatesForCountry(formData.country);
        setStates(fetchedStates);
      } else {
        setStates([]);
      }
    };
    loadStates();
  }, [formData.country]);

  // Update form data when initialData changes (for edit mode)
  useEffect(() => {
    if (isEditMode && initialData && Object.keys(initialData).length > 0) {
      // Edit mode - populate with provided data
      setFormData((prev) => ({
        ...prev,
        name: initialData.name || prev.name,
        slug: initialData.slug || prev.slug,
        description: initialData.description || prev.description,
        country: initialData.country || prev.country,
        state: initialData.state || prev.state,
        city: initialData.city || prev.city,
        address: initialData.address || prev.address,
        institution_type: initialData.institution_type || prev.institution_type,
        domain_type: (initialData.custom_domain ? "custom" : "platform") as "platform" | "custom",
        platform_subdomain: initialData.platform_subdomain || prev.platform_subdomain,
        custom_domain: initialData.custom_domain || prev.custom_domain,
        email: initialData.email || prev.email,
        phone: initialData.phone || prev.phone,
        website_url: initialData.website_url || prev.website_url,
        subscription_tier: initialData.subscription_tier || prev.subscription_tier,
        subscription_status: initialData.subscription_status || prev.subscription_status,
        subscription_start_date: initialData.subscription_start_date || prev.subscription_start_date,
        subscription_end_date: initialData.subscription_end_date || prev.subscription_end_date,
        max_students: initialData.max_students || prev.max_students,
        max_courses: initialData.max_courses || prev.max_courses,
        logo_url: initialData.logo_url || prev.logo_url,
        color_primary: initialData.color_primary || prev.color_primary,
      }));
      if (initialData.logo_url) {
        setLogoPreview(initialData.logo_url);
      }
    } else if (!isEditMode && isOpen) {
      // Create mode - reset form when modal opens
      resetForm();
    }
  }, [initialData, isEditMode, isOpen]);

  const validateField = (name: string, value: any): string => {
    if (["name", "email"].includes(name) && !String(value).trim()) {
      return `${name.replace(/_/g, " ")} is required`;
    }
    if (name === "email" && !String(value).match(/^[^\s@]+@[^\s@]+\.[^\s@]+$/)) {
      return "Please enter a valid email";
    }
    if (name === "platform_subdomain" && formData.domain_type === "platform" && !String(value).trim()) {
      return "Platform subdomain is required";
    }
    if (name === "custom_domain" && formData.domain_type === "custom" && !String(value).trim()) {
      return "Custom domain is required";
    }
    if ((name === "platform_subdomain" || name === "custom_domain") && value && !String(value).match(/^[a-z0-9.-]*$/)) {
      return "Only lowercase letters, numbers, dots, and hyphens allowed";
    }
    return "";
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    const fieldName = name as keyof CreateInstitutionData;
    
    let finalValue: any = value;
    if (["max_students", "max_courses"].includes(name)) {
      finalValue = parseInt(value) || 0;
    }

    setFormData((prev) => ({
      ...prev,
      [fieldName]: finalValue,
    }));

    if (errors[fieldName]) {
      const newErrors = { ...errors };
      delete newErrors[fieldName];
      setErrors(newErrors);
    }
  };

  const handleDropdownChange = (fieldName: keyof CreateInstitutionData, value: string | number) => {
    const strValue = String(value);
    setFormData((prev) => ({
      ...prev,
      [fieldName]: strValue,
    }));

    if (errors[fieldName]) {
      const newErrors = { ...errors };
      delete newErrors[fieldName];
      setErrors(newErrors);
    }
  };

  const handleDateChange = (fieldName: keyof CreateInstitutionData, dateStr: string) => {
    setFormData((prev) => ({
      ...prev,
      [fieldName]: dateStr,
    }));

    if (errors[fieldName]) {
      const newErrors = { ...errors };
      delete newErrors[fieldName];
      setErrors(newErrors);
    }
  };

  const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate file type
    const validTypes = ["image/png", "image/jpeg", "image/gif", "image/webp"];
    if (!validTypes.includes(file.type)) {
      alert("Please upload a valid image file (PNG, JPG, GIF, WebP)");
      return;
    }

    // Validate file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      alert("File size must be less than 5MB");
      return;
    }

    try {
      // Create form data for file upload
      const formDataObj = new FormData();
      formDataObj.append("file", file);
      formDataObj.append("institution_name", formData.name || "institution");

      // Upload file
      const response = await fetch("/api/institutions/upload-logo", {
        method: "POST",
        body: formDataObj,
      });

      if (!response.ok) {
        throw new Error("Upload failed");
      }

      const data = await response.json();
      setFormData((prev) => ({
        ...prev,
        logo_url: data.url,
      }));

      // Create preview
      const reader = new FileReader();
      reader.onload = (event) => {
        setLogoPreview(event.target?.result as string);
      };
      reader.readAsDataURL(file);
    } catch (error) {
      alert("Failed to upload logo. Please try again.");
    }
  };

  const handleRemoveLogo = () => {
    setFormData((prev) => ({
      ...prev,
      logo_url: "",
    }));
    setLogoPreview("");
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Validate required fields
    const newErrors: Partial<Record<keyof CreateInstitutionData, string>> = {};
    ["name", "email"].forEach((field) => {
      const error = validateField(field, formData[field as keyof CreateInstitutionData]);
      if (error) {
        newErrors[field as keyof CreateInstitutionData] = error;
      }
    });

    // Validate domain field based on domain_type
    const domainField = formData.domain_type === "platform" ? "platform_subdomain" : "custom_domain";
    const domainError = validateField(domainField, formData[domainField as keyof CreateInstitutionData]);
    if (domainError) {
      newErrors[domainField as keyof CreateInstitutionData] = domainError;
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    // Call the onSubmit handler with form data
    await onSubmit(formData);

    // Reset form
    resetForm();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={isEditMode ? "Edit Institution" : "Create New Institution"}
      subtitle={isEditMode ? "Update institution information" : "Add a complete educational institution with all required information"}
      icon={<Building2 size={24} />}
      size="xl"
      footer={
        <>
          <button
            onClick={onClose}
            disabled={isSubmitting}
            className="px-4 py-2.5 text-gray-700 dark:text-gray-300 border border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 font-medium text-sm transition-all duration-200 disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            onClick={handleSubmit}
            disabled={isSubmitting}
            className="px-6 py-2.5 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white rounded-lg font-medium text-sm transition-all duration-200 disabled:opacity-50 flex items-center gap-2"
          >
            {isSubmitting ? (
              <>
                <div className="animate-spin h-4 w-4 border-2 border-white border-t-transparent rounded-full" />
                {isEditMode ? "Updating..." : "Creating..."}
              </>
            ) : (
              isEditMode ? "Update Institution" : "Create Institution"
            )}
          </button>
        </>
      }
    >
      <form className="space-y-8" autoComplete="off">
      {/* ===== SECTION 1: Location & Basic Info ===== */}
<div className="pb-6 border-b border-gray-200 dark:border-gray-700">
  <SectionHeader number={1} title="Location & Basic Info" />

  <div className="space-y-4">

    {/* Row 1: Institution Name | Slug */}
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      <FormInput
        label="Institution Name"
        name="name"
        placeholder="e.g., Gombe State University"
        required
        value={formData.name}
        onChange={handleInputChange}
        hasError={errors.name}
        disabled={isSubmitting}
      />
      <FormInput
        label="Slug"
        name="slug"
        placeholder="e.g., gsu"
        value={formData.slug}
        onChange={handleInputChange}
        hasError={errors.slug}
        disabled={isSubmitting}
      />
    </div>

    {/* Row 2: Country | State */}
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      <div>
        <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
          Country
        </label>
        <Dropdown
          options={countries}
          value={formData.country}
          onChange={(value) => {
            handleDropdownChange("country", value);
            setFormData((prev) => ({ ...prev, state: "", city: "" }));
          }}
          placeholder="Select country"
          searchable
        />
      </div>

      <div>
        <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
          State/Region 
        </label>
        <Dropdown
          options={states}
          value={formData.state}
          onChange={(value) => {
            handleDropdownChange("state", value);
            setFormData((prev) => ({ ...prev, city: "" }));
          }}
          placeholder="Select state"
          searchable
          disabled={!formData.country}
        />
      </div>
    </div>

    {/* Row 3: City | Address */}
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      <div>
        <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
          City/LGA
         
          {formData.country !== "Nigeria" && formData.state && (
            <span className="text-gray-500 text-xs ml-2">(type manually)</span>
          )}
        </label>
        {formData.country === "Nigeria" && formData.state ? (
          <Dropdown
            options={(LGAS_BY_STATE[formData.state] || []).map((lga) => ({
              label: lga,
              value: lga,
            }))}
            value={formData.city}
            onChange={(value) => handleDropdownChange("city", value)}
            placeholder="Select city/LGA"
            searchable
          />
        ) : (
          <input
            type="text"
            name="city"
            value={String(formData.city) || ""}
            onChange={handleInputChange}
            placeholder={formData.state ? "e.g., enter your city" : "Select state first"}
            disabled={isSubmitting || !formData.state}
            className={`w-full px-4 py-2.5 rounded-lg border transition-all duration-200 text-sm ${
              errors.city
                ? "border-red-500 dark:border-red-500 bg-red-50 dark:bg-red-900/20 text-gray-900 dark:text-white"
                : "border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            }`}
          />
        )}
        {errors.city && (
          <p className="mt-1 text-xs text-red-600 dark:text-red-400">{errors.city}</p>
        )}
      </div>

      <FormInput
        label="Address"
        name="address"
        placeholder="Street address"
        value={formData.address}
        onChange={handleInputChange}
        hasError={errors.address}
        disabled={isSubmitting}
      />
    </div>

  </div>
</div>

        {/* ===== SECTION 2: Institution Details ===== */}
        <div className="pb-6 border-b border-gray-200 dark:border-gray-700">
          <SectionHeader number={2} title="Institution Details" />
          
          <div className="space-y-4">
            {/* Row 1: Institution Type | Website URL */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                  Institution Type
                </label>
                <Dropdown
                  options={INSTITUTION_TYPES}
                  value={formData.institution_type}
                  onChange={(value) => handleDropdownChange("institution_type", value)}
                  placeholder="Select institution type"
                />
              </div>
              <FormInput
                label="Website URL"
                name="website_url"
                type="url"
                placeholder="https://institution.edu.ng"
                value={formData.website_url}
                onChange={handleInputChange}
                hasError={errors.website_url}
                disabled={isSubmitting}
              />
            </div>

            {/* Row 2: Phone | Email */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <FormInput
                label="Phone"
                name="phone"
                placeholder="+234 800 000 0000"
                value={formData.phone}
                onChange={handleInputChange}
                hasError={errors.phone}
                disabled={isSubmitting}
              />

              <FormInput
                label="Institution Email"
                name="email"
                type="email"
                placeholder="admin@institution.edu.ng"
                required
                value={formData.email}
                onChange={handleInputChange}
                hasError={errors.email}
                disabled={isSubmitting}
              />
            </div>
              {/* Row 3: Description (Full width) */}
              <FormTextarea
                label="Description"
                name="description"
                placeholder="Brief description of the institution"
                value={formData.description}
                onChange={handleInputChange}
                hasError={errors.description}
                disabled={isSubmitting}
              />
          </div>
        </div>

       {/* ===== SECTION 3: Logo & Branding ===== */}
        <div className="pb-6 border-b border-gray-200 dark:border-gray-700">
          <SectionHeader number={3} title="Logo & Branding" />

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">

            {/* Logo Upload (takes 2 columns) */}
            <div className="md:col-span-2">
              <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                Institution Logo
              </label>

              <div className="border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg p-6 text-center hover:border-blue-400 transition">
                
                {logoPreview ? (
                  <div className="relative inline-block">
                    <img
                      src={logoPreview}
                      alt="Logo preview"
                      className="max-h-32 max-w-32 object-contain mx-auto"
                    />
                    <button
                      type="button"
                      onClick={handleRemoveLogo}
                      className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 hover:bg-red-600"
                    >
                      <X size={16} />
                    </button>
                  </div>
                ) : (
                  <div className="space-y-2">
                    <Upload className="mx-auto text-gray-400" size={32} />
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      Click to upload or drag and drop
                    </p>
                    <p className="text-xs text-gray-500 dark:text-gray-500">
                      PNG, JPG, GIF, WebP (max 5MB)
                    </p>
                  </div>
                )}

                <input
                  type="file"
                  ref={fileInputRef}
                  onChange={handleLogoUpload}
                  accept="image/*"
                  disabled={isSubmitting}
                  className="hidden"
                />

                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={isSubmitting}
                  className="mt-4 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 text-sm font-medium transition-all disabled:opacity-50"
                >
                  {logoPreview ? "Change Logo" : "Upload Logo"}
                </button>
              </div>
            </div>

            {/* Primary Color (side panel) */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                Primary Color
              </label>

              <p className="text-xs text-gray-600 dark:text-gray-400 mb-3">
                Brand color
              </p>

              <div className="space-y-3">
                <input
                  type="color"
                  name="color_primary"
                  value={formData.color_primary}
                  onChange={handleInputChange}
                  className="w-full h-12 rounded-lg border border-gray-300 dark:border-gray-600 cursor-pointer"
                />

                <input
                  type="text"
                  name="color_primary"
                  value={formData.color_primary}
                  onChange={handleInputChange}
                  placeholder="#2563eb"
                  className="w-full px-4 py-2.5 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white text-sm"
                />
              </div>
            </div>

          </div>
        </div>

        {/* ===== SECTION 4: Domain Configuration ===== */}
        <div className="pb-6 border-b border-gray-200 dark:border-gray-700">
          <SectionHeader number={4} title="Domain Configuration" />

          <div className="space-y-4">

            {/* Row 1: Domain Type | Domain Value */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

              {/* Domain Type */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                  Domain Type
                </label>
                <Dropdown
                  options={DOMAIN_TYPES}
                  value={formData.domain_type}
                  onChange={(value) =>
                    handleDropdownChange("domain_type", value as "platform" | "custom")
                  }
                  placeholder="Select domain type"
                />
              </div>

              {/* Conditional Input */}
              <div>
                {formData.domain_type === "platform" && (
                  <FormInput
                    label="Platform Subdomain"
                    name="platform_subdomain"
                    placeholder="e.g., gsu"
                    required
                    value={formData.platform_subdomain}
                    onChange={handleInputChange}
                    hasError={errors.platform_subdomain}
                    disabled={isSubmitting}
                  />
                )}

                {formData.domain_type === "custom" && (
                  <FormInput
                    label="Custom Domain"
                    name="custom_domain"
                    placeholder="e.g., portal.gsu.edu.ng"
                    required
                    value={formData.custom_domain}
                    onChange={handleInputChange}
                    hasError={errors.custom_domain}
                    disabled={isSubmitting}
                  />
                )}
              </div>

            </div>

          </div>
        </div>

        {/* ===== SECTION 5: Subscription & Limits ===== */}
        <div className="pb-6 border-b border-gray-200 dark:border-gray-700">
          <SectionHeader number={5} title="Subscription & Limits" />
          
          <div className="space-y-4">
            {/* Row 1: Subscription Tier | Subscription Status */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                  Subscription Tier
                </label>
                <Dropdown
                  options={SUBSCRIPTION_TIERS}
                  value={formData.subscription_tier}
                  onChange={(value) => handleDropdownChange("subscription_tier", value)}
                  placeholder="Select tier"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                  Subscription Status
                </label>
                <Dropdown
                  options={SUBSCRIPTION_STATUSES}
                  value={formData.subscription_status}
                  onChange={(value) => handleDropdownChange("subscription_status", value)}
                  placeholder="Select status"
                />
              </div>
            </div>

            {/* Row 2: Subscription Start Date | Subscription End Date */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                  Subscription Start Date
                </label>
                <DatePicker
                  value={formData.subscription_start_date}
                  onChange={(date) => handleDateChange("subscription_start_date", date)}
                  placeholder="Select date"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                  Subscription End Date
                </label>
                <DatePicker
                  value={formData.subscription_end_date}
                  onChange={(date) => handleDateChange("subscription_end_date", date)}
                  placeholder="Select date"
                  minDate={formData.subscription_start_date}
                />
              </div>
            </div>

            {/* Row 3: Max Students | Max Courses */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <FormInput
                label="Max Students"
                name="max_students"
                type="number"
                placeholder="1000"
                value={formData.max_students}
                onChange={handleInputChange}
                hasError={errors.max_students}
                disabled={isSubmitting}
              />
              <FormInput
                label="Max Courses"
                name="max_courses"
                type="number"
                placeholder="100"
                value={formData.max_courses}
                onChange={handleInputChange}
                hasError={errors.max_courses}
                disabled={isSubmitting}
              />
            </div>
          </div>
        </div>
      </form>
    </Modal>
  );
}