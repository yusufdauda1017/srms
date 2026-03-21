import { Router } from "express";
import { applicantRoutes } from "./applicant";
import { applicationRoutes } from "./application";
import { paymentRoutes } from "./payment";
import { admissionSettingsRoutes } from "./admissionSettings.routes";

export const admissionRoutes = Router();

/**
 * Admission Routes Aggregator
 * Mount all admission sub-module routes
 */

// Admission settings management (open/close, fees, dates)
admissionRoutes.use("/", admissionSettingsRoutes);

// Applicant management routes
admissionRoutes.use("/applicants", applicantRoutes);

// Application submission and tracking routes
admissionRoutes.use("/applications", applicationRoutes);

// Payment processing routes
admissionRoutes.use("/payments", paymentRoutes);

// Health check
admissionRoutes.get("/", (_req, res) => {
  res.json({
    success: true,
    message: "Admissions module ready",
    endpoints: {
      settings: "/api/admissions/settings",
      status: "/api/admissions/status",
      applicants: "/api/admissions/applicants",
      applications: "/api/admissions/applications",
      payments: "/api/admissions/payments",
    },
  });
});
