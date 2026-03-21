import { prisma } from "@config/database";
import { logger } from "@utils/logger";

export interface AdmissionSettingsData {
  is_open: boolean;
  open_date?: Date | null;
  close_date?: Date | null;
  application_fee: number;
}

/**
 * Admission Settings Service
 * 
 * Manages admission portal configuration for institutions:
 * - Get/update admission settings
 * - Check if admissions are open
 * - Manage application fee, open/close dates
 */
class AdmissionSettingsService {
  /**
   * Get admission settings for an institution
   */
  async getSettings(institutionId: string): Promise<AdmissionSettingsData | null> {
    try {
      const settings = await prisma.admissionSettings.findUnique({
        where: { institution_id: institutionId },
      });

      if (!settings) {
        logger.debug(`No admission settings found for institution: ${institutionId}`);
        return null;
      }

      return {
        is_open: settings.is_open,
        open_date: settings.open_date,
        close_date: settings.close_date,
        application_fee: parseFloat(settings.application_fee.toString()),
      };
    } catch (error) {
      logger.error(
        `Error fetching admission settings for ${institutionId}:`,
        error
      );
      throw error;
    }
  }

  /**
   * Update admission settings for an institution
   */
  async updateSettings(
    institutionId: string,
    data: Partial<AdmissionSettingsData>
  ): Promise<AdmissionSettingsData> {
    try {
      // First, ensure settings exist (create if not)
      let settings = await prisma.admissionSettings.findUnique({
        where: { institution_id: institutionId },
      });

      if (!settings) {
        logger.info(`Creating admission settings for institution: ${institutionId}`);
        settings = await prisma.admissionSettings.create({
          data: {
            institution_id: institutionId,
            is_open: data.is_open ?? false,
            open_date: data.open_date ?? null,
            close_date: data.close_date ?? null,
            application_fee: data.application_fee ?? 0,
          },
        });
      } else {
        // Update existing settings
        settings = await prisma.admissionSettings.update({
          where: { institution_id: institutionId },
          data: {
            is_open: data.is_open !== undefined ? data.is_open : settings.is_open,
            open_date: data.open_date !== undefined ? data.open_date : settings.open_date,
            close_date: data.close_date !== undefined ? data.close_date : settings.close_date,
            application_fee:
              data.application_fee !== undefined
                ? data.application_fee
                : settings.application_fee,
          },
        });
      }

      logger.info(`Updated admission settings for institution: ${institutionId}`);

      return {
        is_open: settings.is_open,
        open_date: settings.open_date,
        close_date: settings.close_date,
        application_fee: parseFloat(settings.application_fee.toString()),
      };
    } catch (error) {
      logger.error(
        `Error updating admission settings for ${institutionId}:`,
        error
      );
      throw error;
    }
  }

  /**
   * Check if admissions are open for an institution
   * Considers both is_open flag and date range
   */
  async isAdmissionOpen(institutionId: string): Promise<boolean> {
    try {
      const settings = await prisma.admissionSettings.findUnique({
        where: { institution_id: institutionId },
      });

      if (!settings || !settings.is_open) {
        return false;
      }

      const now = new Date();

      // Check open_date
      if (settings.open_date && now < settings.open_date) {
        return false;
      }

      // Check close_date
      if (settings.close_date && now > settings.close_date) {
        return false;
      }

      return true;
    } catch (error) {
      logger.error(
        `Error checking admission status for ${institutionId}:`,
        error
      );
      return false;
    }
  }

  /**
   * Get admission status details
   */
  async getAdmissionStatus(
    institutionId: string
  ): Promise<{
    isOpen: boolean;
    message: string;
    nextOpen?: Date;
    nextClose?: Date;
  }> {
    try {
      const settings = await prisma.admissionSettings.findUnique({
        where: { institution_id: institutionId },
      });

      if (!settings) {
        return {
          isOpen: false,
          message: "Admission settings not configured",
        };
      }

      const now = new Date();

      if (!settings.is_open) {
        return {
          isOpen: false,
          message: "Admissions are currently closed",
          nextOpen: settings.open_date || undefined,
        };
      }

      if (settings.open_date && now < settings.open_date) {
        return {
          isOpen: false,
          message: "Admissions have not yet opened",
          nextOpen: settings.open_date,
        };
      }

      if (settings.close_date && now > settings.close_date) {
        return {
          isOpen: false,
          message: "Admissions have closed",
          nextClose: settings.close_date,
        };
      }

      return {
        isOpen: true,
        message: "Admissions are open",
        nextClose: settings.close_date || undefined,
      };
    } catch (error) {
      logger.error(
        `Error getting admission status for ${institutionId}:`,
        error
      );
      return {
        isOpen: false,
        message: "Error checking admission status",
      };
    }
  }

  /**
   * Open admissions (set is_open to true and optionally set dates)
   */
  async openAdmissions(
    institutionId: string,
    options?: {
      openDate?: Date;
      closeDate?: Date;
    }
  ): Promise<AdmissionSettingsData> {
    return this.updateSettings(institutionId, {
      is_open: true,
      open_date: options?.openDate,
      close_date: options?.closeDate,
    });
  }

  /**
   * Close admissions (set is_open to false)
   */
  async closeAdmissions(institutionId: string): Promise<AdmissionSettingsData> {
    return this.updateSettings(institutionId, {
      is_open: false,
    });
  }

  /**
   * Set application fee
   */
  async setApplicationFee(
    institutionId: string,
    fee: number
  ): Promise<AdmissionSettingsData> {
    return this.updateSettings(institutionId, {
      application_fee: fee,
    });
  }
}

export const admissionSettingsService = new AdmissionSettingsService();
