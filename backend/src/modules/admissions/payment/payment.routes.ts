import { Router } from "express";
import * as paymentController from "./payment.controller";
import { requireTenant } from "@modules/shared/middleware";

export const paymentRoutes = Router();

/**
 * POST /api/admissions/payments
 * Initiate payment for admission
 */
paymentRoutes.post("/", requireTenant, paymentController.initiatePayment);

/**
 * GET /api/admissions/payments
 * List all payments
 */
paymentRoutes.get("/", requireTenant, paymentController.listPayments);

/**
 * GET /api/admissions/payments/:paymentId
 * Verify payment status
 */
paymentRoutes.get("/:paymentId", requireTenant, paymentController.verifyPayment);

/**
 * POST /api/admissions/payments/:paymentId/refund
 * Process refund
 */
paymentRoutes.post("/:paymentId/refund", requireTenant, paymentController.processRefund);
