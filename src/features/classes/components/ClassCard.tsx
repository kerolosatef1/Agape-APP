import React, { useState } from "react";
import { View, Text, Pressable } from "react-native";
import { useTranslation } from "react-i18next";
import { Pencil, Trash2, UserPlus, Users, X } from "lucide-react-native";
import { Card, CardContent } from "../../../shared/components";
import { COLORS } from "../../../shared/constants/colors";
import { useToast } from "../../../shared/hooks/useToast";
import { getErrorMessage } from "../../../shared/lib/axios/axios.instance";
import { useDeleteClassUser } from "../hooks/classes.hooks";
import { useApprovedUsers } from "../../users/hooks/user.hooks";
import { IClass, IClassUser } from "../types/classes.types";

interface ClassCardProps {
  classData: IClass;
  classUsers: IClassUser[];
  canManageClass: boolean;
  canManageUsers: boolean;
  onEdit: (c: IClass) => void;
  onDelete: (c: IClass) => void;
  onAddUser: (classId: number) => void;
}

export function ClassCard({
  classData, classUsers, canManageClass, canManageUsers,
  onEdit, onDelete, onAddUser,
}: ClassCardProps) {
  const { t } = useTranslation();
  const toast = useToast();
  const deleteUser = useDeleteClassUser();
  const { data: approvedUsers } = useApprovedUsers();
  const [removingId, setRemovingId] = useState<string | null>(null);

  // اسم مناسب للعرض — مش الـ GUID الخام
  const getDisplayName = (user: IClassUser): string => {
    const info = approvedUsers?.find((u) => u.id === user.userId);
    if (info?.name) return info.name;
    if (user.name) return user.name;
    if (user.userName) return user.userName;
    return `${t("classes.classUsers.servant")} ${user.userId.substring(0, 6)}`;
  };

  const handleRemove = async (userId: string) => {
    setRemovingId(userId);
    try {
      await deleteUser.mutateAsync({ userId, classId: classData.classId });
      toast.success(t("classes.toast.removeUserSuccess"));
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setRemovingId(null);
    }
  };

  return (
    <Card className="mb-4">
      <CardContent>
        {/* العنوان + أزرار التحكم */}
        <View className="mb-4 flex-row items-start justify-between">
          <View className="flex-1">
            <Text className="text-lg font-bold" style={{ color: COLORS.primary }}>
              {classData.className}
            </Text>
            <Text className="mt-0.5 text-sm text-gray-500">
              {t("classes.serialNo")}: {classData.classSerialNo}
            </Text>
          </View>

          {canManageClass && (
            <View className="flex-row gap-1">
              <Pressable
                onPress={() => onEdit(classData)}
                hitSlop={6}
                className="h-9 w-9 items-center justify-center rounded-lg active:bg-gray-100"
              >
                <Pencil size={16} color={COLORS.textSecondary} />
              </Pressable>
              <Pressable
                onPress={() => onDelete(classData)}
                hitSlop={6}
                className="h-9 w-9 items-center justify-center rounded-lg active:bg-gray-100"
              >
                <Trash2 size={16} color={COLORS.burgundy} />
              </Pressable>
            </View>
          )}
        </View>

        {/* الخدّام */}
        <View className="border-t border-border pt-3">
          <View className="mb-2 flex-row items-center justify-between">
            <View className="flex-row items-center gap-1.5">
              <Users size={15} color={COLORS.textSecondary} />
              <Text className="text-sm text-gray-600">
                {t("classes.classUsers.title")} ({classUsers.length})
              </Text>
            </View>
            {canManageUsers && (
              <Pressable
                onPress={() => onAddUser(classData.classId)}
                className="flex-row items-center gap-1 rounded-lg border border-border px-2.5 py-1.5 active:bg-gray-50"
              >
                <UserPlus size={12} color={COLORS.primary} />
                <Text className="text-xs font-medium" style={{ color: COLORS.primary }}>
                  {t("classes.classUsers.add")}
                </Text>
              </Pressable>
            )}
          </View>

          {classUsers.length === 0 ? (
            <Text className="text-xs text-gray-400">{t("classes.classUsers.empty")}</Text>
          ) : (
            <View className="flex-row flex-wrap gap-1.5">
              {classUsers.map((user) => (
                <View
                  key={user.userId}
                  className="flex-row items-center gap-1 rounded-full px-2.5 py-1"
                  style={{ backgroundColor: "rgba(26,26,110,0.06)" }}
                >
                  <Text className="text-xs" style={{ color: COLORS.primary }}>
                    {getDisplayName(user)}
                  </Text>
                  {canManageUsers && (
                    <Pressable
                      onPress={() => handleRemove(user.userId)}
                      hitSlop={6}
                      disabled={removingId === user.userId}
                    >
                      <X size={11} color={COLORS.textSecondary} />
                    </Pressable>
                  )}
                </View>
              ))}
            </View>
          )}
        </View>
      </CardContent>
    </Card>
  );
}