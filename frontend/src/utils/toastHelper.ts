import { toast } from "sonner";

/**
 * Toast Notification Utility
 * Provides consistent, formatted toast messages throughout the app
 */

export const toastSuccess = (message: string, description?: string) => {
  return toast.success(message, {
    description,
    duration: 6000,
    icon: "✅",
  });
};

export const toastError = (message: string, description?: string) => {
  return toast.error(message, {
    description,
    duration: 8000,
    icon: "❌",
  });
};

export const toastWarning = (message: string, description?: string) => {
  return toast.warning(message, {
    description,
    duration: 7000,
    icon: "⚠️",
  });
};

export const toastInfo = (message: string, description?: string) => {
  return toast.info(message, {
    description,
    duration: 6000,
    icon: "ℹ️",
  });
};

export const toastLoading = (message: string) => {
  return toast.loading(message, {
    icon: "⏳",
  });
};

export const toastPromise = <T,>(
  promise: Promise<T>,
  messages: {
    loading: string;
    success?: string;
    error?: string;
  }
) => {
  return toast.promise(promise, {
    loading: messages.loading,
    success: messages.success || "Success!",
    error: messages.error || "Error",
  });
};

/**
 * Specific use case toasts
 */

export const authToasts = {
  loginSuccess: () =>
    toastSuccess("Login successful!", "Redirecting to dashboard..."),
  loginFailed: () =>
    toastError("Login failed", "Email or password is incorrect. Please try again."),
  invalidCredentials: () =>
    toastError("Invalid credentials", "Check your email and password."),
  accountDisabled: () =>
    toastError("Account disabled", "Contact support for help."),
  logoutSuccess: () => toastSuccess("Logged out", "See you next time!"),
  sessionExpired: () =>
    toastWarning("Session expired", "Please log in again."),
  unauthorized: () =>
    toastError("Unauthorized", "You don't have permission to access this."),
};

export const validationToasts = {
  fieldRequired: (fieldName: string) =>
    toastWarning(`${fieldName} required`, `Please enter your ${fieldName.toLowerCase()}`),
  invalidEmail: () =>
    toastWarning("Invalid email", "Please enter a valid email address."),
  passwordTooShort: () =>
    toastWarning("Password too short", "Password must be at least 8 characters."),
  passwordMismatch: () =>
    toastWarning("Passwords don't match", "Please check your password entries."),
};

export const crudToasts = {
  createSuccess: (entityName: string) =>
    toastSuccess(`${entityName} created`, `${entityName} has been created successfully.`),
  updateSuccess: (entityName: string) =>
    toastSuccess(`${entityName} updated`, `${entityName} has been updated successfully.`),
  deleteSuccess: (entityName: string) =>
    toastSuccess(`${entityName} deleted`, `${entityName} has been deleted.`),
  fetchSuccess: (entityName: string) =>
    toastSuccess(`Loaded ${entityName}`, `${entityName} data loaded.`),
  createFailed: (entityName: string) =>
    toastError(`Failed to create ${entityName}`, "Please try again."),
  updateFailed: (entityName: string) =>
    toastError(`Failed to update ${entityName}`, "Please try again."),
  deleteFailed: (entityName: string) =>
    toastError(`Failed to delete ${entityName}`, "Please try again."),
  fetchFailed: (entityName: string) =>
    toastError(`Failed to load ${entityName}`, "Please try again."),
};

export const systemToasts = {
  networkError: () =>
    toastError("Network error", "Check your internet connection."),
  serverError: () =>
    toastError("Server error", "Something went wrong. Please try again."),
  unexpectedError: () =>
    toastError("Unexpected error", "An unexpected error occurred. Please try again."),
  copied: () => toastSuccess("Copied", "Text copied to clipboard."),
  noData: () => toastInfo("No data", "No data available to display."),
};
