import { Router } from "express";
import { applicantRoutes } from "./applicant";
import { applicationRoutes } from "./application";
import { paymentRoutes } from "./payment";

export const admissionRoutes = Router();

/**
 * Admission Routes Aggregator
 * Mount all admission sub-module routes
 */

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
      applicants: "/api/admissions/applicants",
      applications: "/api/admissions/applications",
      payments: "/api/admissions/payments",
    },
  });
});
