import { Request, Response } from "express";
import { paymentService } from "./payment.service";
import { logger } from "@utils/logger";

/**
 * Payment Controller
 * Handles HTTP requests for payment operations
 */

export const initiatePayment = async (req: Request, res: Response): Promise<void> => {
  try {
    const tenant = (req as any).tenant;
    const paymentData = req.body;

    const result = await paymentService.initiatePayment(tenant, paymentData);
    res.status(201).json({ success: true, data: result });
  } catch (error) {
    logger.error("Error initiating payment:", error);
    res.status(500).json({ success: false, error: "Failed to initiate payment" });
  }
};

export const verifyPayment = async (req: Request, res: Response): Promise<void> => {
  try {
    const tenant = (req as any).tenant;
    const { paymentId } = req.params;

    const payment = await paymentService.verifyPayment(tenant, paymentId);
    res.json({ success: true, data: payment });
  } catch (error) {
    logger.error("Error verifying payment:", error);
    res.status(500).json({ success: false, error: "Failed to verify payment" });
  }
};

export const listPayments = async (req: Request, res: Response): Promise<void> => {
  try {
    const tenant = (req as any).tenant;
    const filters = req.query;

    const payments = await paymentService.listPayments(tenant, filters);
    res.json({ success: true, data: payments, count: payments.length });
  } catch (error) {
    logger.error("Error listing payments:", error);
    res.status(500).json({ success: false, error: "Failed to list payments" });
  }
};

export const processRefund = async (req: Request, res: Response): Promise<void> => {
  try {
    const tenant = (req as any).tenant;
    const { paymentId } = req.params;

    const result = await paymentService.processRefund(tenant, paymentId);
    res.json({ success: true, data: result });
  } catch (error) {
    logger.error("Error processing refund:", error);
    res.status(500).json({ success: false, error: "Failed to process refund" });
  }
};
