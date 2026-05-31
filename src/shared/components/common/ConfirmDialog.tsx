import React from "react";
import { View, Text } from "react-native";
import { AlertTriangle } from "lucide-react-native";
import { Dialog } from "../ui/Dialog";
import { Button } from "../ui/Button";
import { COLORS } from "../../constants/colors";

interface ConfirmDialogProps {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  description?: string;
  confirmLabel?: string;
  cancelLabel?: string;
  loading?: boolean;
  variant?: "danger" | "primary";
}

export function ConfirmDialog({
  open,
  onClose,
  onConfirm,
  title,
  description,
  confirmLabel = "تأكيد",
  cancelLabel = "إلغاء",
  loading = false,
  variant = "danger",
}: ConfirmDialogProps) {
  return (
    <Dialog open={open} onClose={onClose} variant="center">
      <View className="items-center py-4">
        <View
          className="mb-4 h-14 w-14 items-center justify-center rounded-full"
          style={{
            backgroundColor:
              variant === "danger" ? "rgba(139,26,58,0.1)" : "rgba(26,26,110,0.1)",
          }}
        >
          <AlertTriangle
            size={28}
            color={variant === "danger" ? COLORS.burgundy : COLORS.primary}
          />
        </View>

        <Text className="text-center text-lg font-bold text-gray-900">
          {title}
        </Text>
        {description && (
          <Text className="mt-2 text-center text-sm text-gray-500">
            {description}
          </Text>
        )}

        <View className="mt-6 w-full flex-row gap-3">
          <Button
            label={cancelLabel}
            variant="outline"
            onPress={onClose}
            className="flex-1"
          />
          <Button
            label={confirmLabel}
            variant={variant}
            loading={loading}
            onPress={onConfirm}
            className="flex-1"
          />
        </View>
      </View>
    </Dialog>
  );
}