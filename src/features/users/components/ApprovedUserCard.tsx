import React, { useState } from "react";
import { View, Text, Pressable } from "react-native";
import { useTranslation } from "react-i18next";
import { AtSign, X, Plus, UserX } from "lucide-react-native";
import { Card, CardContent } from "@/shared/components";
import { COLORS } from "@/shared/constants/colors";
import { useToast } from "@/shared/hooks/useToast";
import { getErrorMessage } from "@/shared/lib/axios/axios.instance";
import { usePermissions, ROLE_LABELS } from "@/shared/permissions";
import { useAddRole, useRemoveRole, useAvailableRoles } from "../hooks/user.hooks";
import { IManagedUser } from "../types/users.types";

interface Props {
  user: IManagedUser;
  onRemoveApproval: (user: IManagedUser) => void;
}

export function ApprovedUserCard({ user, onRemoveApproval }: Props) {
  const { t, i18n } = useTranslation();
  const toast = useToast();
  const { can } = usePermissions();
  const canManage = can("USERS_MANAGE");
  const { data: availableRoles } = useAvailableRoles();
  const addRole = useAddRole();
  const removeRole = useRemoveRole();
  const [loadingKey, setLoadingKey] = useState<string | null>(null);

  const lang = i18n.language as "ar" | "en";
  const roleLabel = (role: string) => ROLE_LABELS[role]?.[lang] || role;

  // الأدوار اللي ينفع تتضاف (مش موجودة عند اليوزر)
  const assignable = (availableRoles || []).filter(
    (r) => !user.roles.map((ur) => ur.toLowerCase()).includes(r.toLowerCase())
  );

  const handleAdd = async (role: string) => {
    setLoadingKey(`add-${role}`);
    try {
      await addRole.mutateAsync({ userId: user.id, role });
      toast.success(t("users.toast.roleAdded"));
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setLoadingKey(null);
    }
  };

  const handleRemove = async (role: string) => {
    setLoadingKey(`remove-${role}`);
    try {
      await removeRole.mutateAsync({ userId: user.id, role });
      toast.success(t("users.toast.roleRemoved"));
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setLoadingKey(null);
    }
  };

  return (
    <Card className="mb-3">
      <CardContent>
        {/* الاسم */}
        <View className="flex-row items-center gap-3">
          <View
            className="h-11 w-11 items-center justify-center rounded-full"
            style={{ backgroundColor: COLORS.primary }}
          >
            <Text className="text-base font-bold text-white">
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
          {canManage && (
            <Pressable
              onPress={() => onRemoveApproval(user)}
              hitSlop={6}
              className="h-9 w-9 items-center justify-center rounded-lg active:bg-gray-100"
            >
              <UserX size={18} color={COLORS.burgundy} />
            </Pressable>
          )}
        </View>

        {/* الأدوار الحالية */}
        <View className="mt-3 border-t border-border pt-3">
          <Text className="mb-2 text-xs font-medium text-gray-500">
            {t("users.roles")}
          </Text>
          <View className="flex-row flex-wrap gap-1.5">
            {user.roles.length === 0 ? (
              <Text className="text-xs text-gray-400">{t("users.noRoles")}</Text>
            ) : (
              user.roles.map((role) => (
                <Pressable
                  key={role}
                  onPress={canManage ? () => handleRemove(role) : undefined}
                  disabled={loadingKey === `remove-${role}`}
                  className="flex-row items-center gap-1 rounded-full px-2.5 py-1"
                  style={{ backgroundColor: "rgba(26,26,110,0.08)" }}
                >
                  <Text className="text-xs" style={{ color: COLORS.primary }}>
                    {roleLabel(role)}
                  </Text>
                  {canManage && <X size={11} color={COLORS.textSecondary} />}
                </Pressable>
              ))
            )}
          </View>

          {/* أدوار للإضافة */}
          {canManage && assignable.length > 0 && (
            <>
              <Text className="mb-2 mt-3 text-xs font-medium text-gray-500">
                {t("users.addRole")}
              </Text>
              <View className="flex-row flex-wrap gap-1.5">
                {assignable.map((role) => (
                  <Pressable
                    key={role}
                    onPress={() => handleAdd(role)}
                    disabled={loadingKey === `add-${role}`}
                    className="flex-row items-center gap-1 rounded-full border px-2.5 py-1"
                    style={{ borderColor: COLORS.border }}
                  >
                    <Plus size={11} color={COLORS.primary} />
                    <Text className="text-xs" style={{ color: COLORS.textSecondary }}>
                      {roleLabel(role)}
                    </Text>
                  </Pressable>
                ))}
              </View>
            </>
          )}
        </View>
      </CardContent>
    </Card>
  );
}