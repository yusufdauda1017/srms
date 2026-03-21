/**
 * Admission Module Interfaces
 * Shared types for admissions features
 */

export interface ApplicantData {
  firstName: string;
  lastName: string;
  email: string;
  phoneNumber: string;
  dateOfBirth?: string;
  gender?: string;
  qualification?: string;
}

export interface ApplicationData {
  applicantId: string;
  programId: string;
  applicationDate: string;
  status: "draft" | "submitted" | "under_review" | "accepted" | "rejected" | "waitlisted";
  documents?: string[];
}

export interface PaymentData {
  applicationId: string;
  amount: number;
  currency: string;
  paymentMethod: "paystack" | "stripe" | "bank_transfer";
  reference?: string;
}

export interface AdmissionResponse {
  success: boolean;
  data?: any;
  error?: string;
  message?: string;
}
