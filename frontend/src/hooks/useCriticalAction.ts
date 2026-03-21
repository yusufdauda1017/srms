import { useState } from "react";
import { useAuthStore } from "@stores/authStore";

interface CriticalActionConfig {
  type: "create" | "delete" | "roleChange";
  onConfirm: () => Promise<void>;
  itemName?: string;
}

/**
 * Custom hook for handling critical actions that require ReAuth
 * 
 * Usage:
 * const { triggerAction, isReAuthOpen, handleReAuthSuccess } = useCriticalAction();
 * 
 * // To require ReAuth for an action:
 * await triggerAction({
 *   type: "delete",
 *   itemName: "Institution Name",
 *   onConfirm: async () => {
 *     // Perform the actual action here
 *     await apiClient.delete(`/institutions/${id}`);
 *   }
 * });
 */
export function useCriticalAction() {
  const { user, setShowReAuthModal } = useAuthStore();
  const [isReAuthOpen, setIsReAuthOpen] = useState(false);
  const [pendingAction, setPendingAction] = useState<CriticalActionConfig | null>(null);

  const triggerAction = async (config: CriticalActionConfig) => {
    setPendingAction(config);
    setIsReAuthOpen(true);
    setShowReAuthModal(true);
  };

  const handleReAuthSuccess = async () => {
    if (!pendingAction) return;

    try {
      await pendingAction.onConfirm();
      setIsReAuthOpen(false);
      setPendingAction(null);
      setShowReAuthModal(false);
    } catch (error) {
      console.error("Critical action failed:", error);
      throw error;
    }
  };

  const handleReAuthCancel = () => {
    setIsReAuthOpen(false);
    setPendingAction(null);
    setShowReAuthModal(false);
  };

  return {
    triggerAction,
    isReAuthOpen,
    handleReAuthSuccess,
    handleReAuthCancel,
    pendingAction,
    userEmail: user?.email || "",
  };
}
