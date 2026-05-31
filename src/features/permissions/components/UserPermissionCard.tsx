import React, { useState } from "react";
import { View, Text, Pressable } from "react-native";
import { useTranslation } from "react-i18next";
import { UserX, Plus, X, AtSign, Shield } from "lucide-react-native";
import { Card, CardContent, Button } from "@/shared/components";
import { COLORS } from "@/shared/constants/colors";
import { useToast } from "@/shared/hooks/useToast";
import { getErrorMessage } from "@/shared/lib/axios/axios.instance";
import { usePermissions, getRoleStyle, ROLE_LABELS } from "@/shared/permissions";
import { useAddRole, useRemoveRole } from "@/features/users/hooks/user.hooks";
import { IManagedUser } from "@/features/users/types/users.types";

interface Props {
  user: IManagedUser;
  availableRoles: string[];
  onRemoveApproval: (user: IManagedUser) => void;
}

export function UserPermissionCard({ user, availableRoles, onRemoveApproval }: Props) {
  const { t, i18n } = useTranslation();
  const toast = useToast();
  const { can } = usePermissions();
  const canManageRoles = can("USERS_ROLES_MANAGE");
  const canRemove = can("USERS_MANAGE");
  const addRole = useAddRole();
  const removeRole = useRemoveRole();
  const [loadingKey, setLoadingKey] = useState<string | null>(null);

  const lang = i18n.language as "ar" | "en";
  const roleLabel = (role: string) => ROLE_LABELS[role]?.[lang] || role;

  const assignable = availableRoles.filter(
    (r) => !user.roles.map((ur) => ur.toLowerCase()).includes(r.toLowerCase())
  );

  const handleAdd = async (role: string) => {
    setLoadingKey(`add-${role}`);
    try {
      await addRole.mutateAsync({ userId: user.id, role });
      toast.success(t("permissions.toast.roleAdded"));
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
      toast.success(t("permissions.toast.roleRemoved"));
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setLoadingKey(null);
    }
  };

  return (
    <Card className="mb-3">
      <CardContent>
        {/* Header */}
        <View className="flex-row items-center gap-3">
          <View
            className="h-14 w-14 items-center justify-center rounded-full"
            style={{ backgroundColor: COLORS.primary }}
          >
            <Text className="text-xl font-bold text-white">
              {user.name.charAt(0).toUpperCase()}
            </Text>
          </View>
          <View className="flex-1">
            <Text className="text-lg font-bold" style={{ color: COLORS.primary }}>
              {user.name}
            </Text>
            <View className="flex-row items-center gap-1">
              <AtSign size={12} color={COLORS.textMuted} />
              <Text className="text-sm text-gray-500">{user.userName}</Text>
            </View>
          </View>
          {canRemove && (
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
        <View className="mt-4 border-t border-border pt-3">
          <View className="mb-2 flex-row items-center gap-1.5">
            <Shield size={14} color={COLORS.primary} />
            <Text className="text-xs font-bold uppercase" style={{ color: COLORS.primary }}>
              {t("permissions.currentRoles")} ({user.roles.length})
            </Text>
          </View>

          {user.roles.length === 0 ? (
            <Text className="text-sm text-gray-400">{t("permissions.noRoles")}</Text>
          ) : (
            <View className="flex-row flex-wrap gap-2">
              {user.roles.map((role) => {
                const style = getRoleStyle(role);
                return (
                  <Pressable
                    key={role}
                    onPress={canManageRoles ? () => handleRemove(role) : undefined}
                    disabled={loadingKey === `remove-${role}`}
                    className="flex-row items-center gap-1.5 rounded-lg px-3 py-1.5"
                    style={{ backgroundColor: style.bg }}
                  >
                    <Text className="text-sm font-medium" style={{ color: style.text }}>
                      {roleLabel(role)}
                    </Text>
                    {canManageRoles && <X size={13} color={style.text} />}
                  </Pressable>
                );
              })}
            </View>
          )}
        </View>
        {canManageRoles && assignable.length > 0 && (
          <View className="mt-3">
            <View className="mb-2 flex-row items-center gap-1.5">
              <Plus size={14} color={COLORS.gold} />
              <Text className="text-xs font-bold uppercase" style={{ color: COLORS.gold }}>
                {t("permissions.addRole")}
              </Text>
            </View>
            <View className="flex-row flex-wrap gap-2">
              {assignable.map((role) => {
                const style = getRoleStyle(role);
                return (
                  <Pressable
                    key={role}
                    onPress={() => handleAdd(role)}
                    disabled={loadingKey === `add-${role}`}
                    className="flex-row items-center gap-1.5 rounded-lg border border-dashed bg-white px-3 py-1.5"
                    style={{ borderColor: style.text }}
                  >
                    <Plus size={13} color={style.text} />
                    <Text className="text-sm font-medium" style={{ color: style.text }}>
                      {roleLabel(role)}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </View>
        )}
      </CardContent>
    </Card>
  );
}