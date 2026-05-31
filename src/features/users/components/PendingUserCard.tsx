import React from "react";
import { View, Text } from "react-native";
import { useTranslation } from "react-i18next";
import { UserCheck, AtSign } from "lucide-react-native";
import { Card, CardContent, Button } from "@/shared/components";
import { COLORS } from "@/shared/constants/colors";
import { useToast } from "@/shared/hooks/useToast";
import { getErrorMessage } from "@/shared/lib/axios/axios.instance";
import { usePermissions } from "@/shared/permissions";
import { useApproveUser } from "../hooks/user.hooks";
import { IManagedUser } from "../types/users.types";

export function PendingUserCard({ user }: { user: IManagedUser }) {
  const { t } = useTranslation();
  const toast = useToast();
  const { can } = usePermissions();
  const canManage = can("USERS_MANAGE");
  const approve = useApproveUser();

  const handleApprove = async () => {
    try {
      await approve.mutateAsync(user.id);
      toast.success(t("users.toast.approveSuccess"));
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  };

  return (
    <Card className="mb-3">
      <CardContent>
        <View className="flex-row items-center gap-3">
          <View
            className="h-12 w-12 items-center justify-center rounded-full"
            style={{ backgroundColor: COLORS.primary }}
          >
            <Text className="text-lg font-bold text-white">
              {user.name.charAt(0).toUpperCase()}
            </Text>
          </View>
          <View className="flex-1">
            <Text className="text-base font-bold" style={{ color: COLORS.primary }}>
              {user.name}
            </Text>
            <View className="flex-row items-center gap-1">
              <AtSign size={11} color={COLORS.textMuted} />
              <Text className="text-xs text-gray-500">{user.userName}</Text>
            </View>
          </View>
          <View className="rounded-full px-2.5 py-1" style={{ backgroundColor: "rgba(196,148,61,0.12)" }}>
            <Text className="text-xs font-medium" style={{ color: COLORS.gold }}>
              {t("users.pending")}
            </Text>
          </View>
        </View>

        {canManage && (
          <Button
            label={t("users.approve")}
            variant="primary"
            icon={<UserCheck size={16} color="#fff" />}
            onPress={handleApprove}
            loading={approve.isPending}
            className="mt-4"
            style={{ backgroundColor: COLORS.success }}
          />
        )}
      </CardContent>
    </Card>
  );
}