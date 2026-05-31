import React from "react";
import { View, Text, Pressable, ScrollView } from "react-native";
import { useTranslation } from "react-i18next";
import { Users, Plus, X } from "lucide-react-native";
import { Dialog } from "@/shared/components";
import { COLORS } from "@/shared/constants/colors";
import { useToast } from "@/shared/hooks/useToast";
import { getErrorMessage } from "@/shared/lib/axios/axios.instance";
import { usePermissions } from "@/shared/permissions";
import { useApprovedUsers } from "@/features/users/hooks/user.hooks";
import { useAddTaskUser, useDeleteTaskUser } from "../hooks/tasks.hooks";
import { ITask } from "../types/tasks.types";

interface Props {
  open: boolean;
  onClose: () => void;
  task: ITask | null;
  assignedUserIds: string[];
}

export function TaskAssignDialog({ open, onClose, task, assignedUserIds }: Props) {
  const { t } = useTranslation();
  const toast = useToast();
  const { can } = usePermissions();
  const canManage = can("TASKS_USERS_MANAGE");
  const { data: users } = useApprovedUsers();
  const addM = useAddTaskUser();
  const delM = useDeleteTaskUser();
  const [busy, setBusy] = React.useState<string | null>(null);

  if (!task) return null;

  const assigned = users?.filter((u) => assignedUserIds.includes(u.id)) || [];
  const available = users?.filter((u) => !assignedUserIds.includes(u.id)) || [];

  const handleAdd = async (userId: string) => {
    setBusy(userId);
    try {
      await addM.mutateAsync({ userId, taskId: task.taskId });
      toast.success(t("tasks.assign.added"));
    } catch (e) { toast.error(getErrorMessage(e)); }
    finally { setBusy(null); }
  };

  const handleRemove = async (userId: string) => {
    setBusy(userId);
    try {
      await delM.mutateAsync({ userId, taskId: task.taskId });
      toast.success(t("tasks.assign.removed"));
    } catch (e) { toast.error(getErrorMessage(e)); }
    finally { setBusy(null); }
  };

  return (
    <Dialog open={open} onClose={onClose} title={t("tasks.assign.title")} icon={<Users size={18} color="#fff" />}>
      <View className="gap-4 pb-4" style={{ maxHeight: 460 }}>
        <Text className="text-sm text-gray-500" numberOfLines={2}>{task.taskDescription}</Text>
        <ScrollView showsVerticalScrollIndicator={false}>
          {/* المعيّنين */}
          <Text className="mb-2 text-xs font-bold uppercase" style={{ color: COLORS.primary }}>
            {t("tasks.assign.current")} ({assigned.length})
          </Text>
          {assigned.length === 0 ? (
            <Text className="mb-3 text-sm text-gray-400">{t("tasks.assign.noMembers")}</Text>
          ) : (
            <View className="mb-4 flex-row flex-wrap gap-2">
              {assigned.map((u) => (
                <Pressable
                  key={u.id}
                  onPress={canManage ? () => handleRemove(u.id) : undefined}
                  disabled={busy === u.id}
                  className="flex-row items-center gap-1.5 rounded-lg px-3 py-1.5"
                  style={{ backgroundColor: "rgba(26,26,110,0.08)" }}
                >
                  <Text className="text-sm font-medium" style={{ color: COLORS.primary }}>{u.name}</Text>
                  {canManage && <X size={13} color={COLORS.burgundy} />}
                </Pressable>
              ))}
            </View>
          )}

          {/* المتاحين للإضافة */}
          {canManage && available.length > 0 && (
            <>
              <Text className="mb-2 text-xs font-bold uppercase" style={{ color: COLORS.gold }}>
                {t("tasks.assign.available")}
              </Text>
              <View className="flex-row flex-wrap gap-2">
                {available.map((u) => (
                  <Pressable
                    key={u.id}
                    onPress={() => handleAdd(u.id)}
                    disabled={busy === u.id}
                    className="flex-row items-center gap-1.5 rounded-lg border border-dashed bg-white px-3 py-1.5"
                    style={{ borderColor: COLORS.gold }}
                  >
                    <Plus size={13} color={COLORS.gold} />
                    <Text className="text-sm font-medium" style={{ color: COLORS.gold }}>{u.name}</Text>
                  </Pressable>
                ))}
              </View>
            </>
          )}
        </ScrollView>
      </View>
    </Dialog>
  );
}