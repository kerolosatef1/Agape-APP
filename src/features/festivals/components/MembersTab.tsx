import React, { useState, useMemo } from "react";
import { View, Text, Pressable, ScrollView } from "react-native";
import { useTranslation } from "react-i18next";
import { Plus, Trash2, Crown } from "lucide-react-native";
import {
  Button, EmptyState, Loader, Card, CardContent,
} from "@/shared/components";
import { COLORS } from "@/shared/constants/colors";
import { useToast } from "@/shared/hooks/useToast";
import { getErrorMessage } from "@/shared/lib/axios/axios.instance";
import { usePermissions } from "@/shared/permissions";
import { useApprovedUsers } from "@/features/users/hooks/user.hooks";
import {
  useFamilies, useFestivalUsers,
  useAddFestivalUser, useEditFestivalUser, useDeleteFestivalUser,
} from "../hooks/festivals.hooks";

export function MembersTab() {
  const { t } = useTranslation();
  const toast = useToast();
  const { can } = usePermissions();
  const canManage = can("FAMILY_USERS_MANAGE");

  const { data: families, isLoading } = useFamilies();
  const { data: festivalUsers } = useFestivalUsers();
  const { data: approvedUsers } = useApprovedUsers({ enabled: can("USERS_VIEW") || canManage });
  const addM = useAddFestivalUser();
  const editM = useEditFestivalUser();
  const delM = useDeleteFestivalUser();

  const [selectedFamily, setSelectedFamily] = useState<number | null>(null);
  const [busyUser, setBusyUser] = useState<string | null>(null);

  const teamMembers = useMemo(
    () => festivalUsers?.filter((u) => u.festivalFamilyId === selectedFamily) || [],
    [festivalUsers, selectedFamily]
  );

  const userName = (userId: string) =>
    approvedUsers?.find((u) => u.id === userId)?.name || `${t("members.member")} ${userId.substring(0, 6)}`;

  const availableUsers = useMemo(
    () => approvedUsers?.filter((u) => !teamMembers.some((m) => m.userId === u.id)) || [],
    [approvedUsers, teamMembers]
  );

  const handleAdd = async (userId: string) => {
    if (!selectedFamily) return;
    setBusyUser(userId);
    try {
      await addM.mutateAsync({ festivalFamilyId: selectedFamily, userId });
      toast.success(t("members.toast.added"));
    } catch (e) { toast.error(getErrorMessage(e)); }
    finally { setBusyUser(null); }
  };

  const handleRemove = async (userId: string) => {
    if (!selectedFamily) return;
    setBusyUser(userId);
    try {
      await delM.mutateAsync({ festivalFamilyId: selectedFamily, userId });
      toast.success(t("members.toast.removed"));
    } catch (e) { toast.error(getErrorMessage(e)); }
    finally { setBusyUser(null); }
  };

  const handleToggleLead = async (userId: string, current: boolean) => {
    if (!selectedFamily) return;
    setBusyUser(userId);
    try {
      await editM.mutateAsync({ festivalFamilyId: selectedFamily, userId, isLead: !current });
    } catch (e) { toast.error(getErrorMessage(e)); }
    finally { setBusyUser(null); }
  };

  if (isLoading) return <Loader />;

  return (
    <View>
      {/* اختيار الفريق */}
      <Text className="mb-2 text-sm font-medium" style={{ color: COLORS.textSecondary }}>
        {t("members.selectTeam")}
      </Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} className="mb-4 flex-row">
        {families?.map((f) => {
          const sel = selectedFamily === f.festivalFamilyId;
          return (
            <Pressable
              key={f.festivalFamilyId}
              onPress={() => setSelectedFamily(f.festivalFamilyId)}
              className="mr-2 rounded-full px-4 py-2"
              style={{ backgroundColor: sel ? COLORS.primary : "rgba(26,26,110,0.06)" }}
            >
              <Text className="text-sm font-medium" style={{ color: sel ? "#fff" : COLORS.primary }}>
                {f.festivalFamilyName}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>

      {!selectedFamily ? (
        <EmptyState icon={<Crown size={28} color={COLORS.gold} />} title={t("members.chooseTeam")} />
      ) : (
        <>
          {/* أعضاء الفريق */}
          {teamMembers.length === 0 ? (
            <Text className="py-4 text-center text-gray-400">{t("members.empty")}</Text>
          ) : (
            teamMembers.map((member) => (
              <Card
                key={`${member.festivalFamilyId}-${member.userId}`}
                className="mb-2"
                style={member.isLead ? { borderWidth: 2, borderColor: COLORS.gold } : undefined}
              >
                <CardContent>
                  <View className="flex-row items-center justify-between">
                    <View className="flex-row items-center gap-2">
                      <Text className="font-medium" style={{ color: COLORS.primary }}>
                        {userName(member.userId)}
                      </Text>
                      {member.isLead && (
                        <View className="flex-row items-center gap-1 rounded-full px-2 py-0.5" style={{ backgroundColor: "rgba(196,148,61,0.15)" }}>
                          <Crown size={10} color={COLORS.gold} />
                          <Text className="text-[10px] font-bold" style={{ color: COLORS.gold }}>{t("members.leader")}</Text>
                        </View>
                      )}
                    </View>
                    {canManage && (
                      <View className="flex-row gap-1">
                        <Pressable
                          onPress={() => handleToggleLead(member.userId, member.isLead)}
                          disabled={busyUser === member.userId}
                          hitSlop={6}
                          className="h-8 w-8 items-center justify-center rounded-lg active:bg-gray-100"
                        >
                          <Crown size={15} color={member.isLead ? COLORS.gold : COLORS.textMuted} />
                        </Pressable>
                        <Pressable
                          onPress={() => handleRemove(member.userId)}
                          disabled={busyUser === member.userId}
                          hitSlop={6}
                          className="h-8 w-8 items-center justify-center rounded-lg active:bg-gray-100"
                        >
                          <Trash2 size={15} color={COLORS.burgundy} />
                        </Pressable>
                      </View>
                    )}
                  </View>
                </CardContent>
              </Card>
            ))
          )}

          {/* إضافة عضو */}
          {canManage && availableUsers.length > 0 && (
            <View className="mt-4">
              <Text className="mb-2 text-sm font-medium" style={{ color: COLORS.textSecondary }}>
                {t("members.addMember")}
              </Text>
              {availableUsers.map((u) => (
                <Pressable
                  key={u.id}
                  onPress={() => handleAdd(u.id)}
                  disabled={busyUser === u.id}
                  className="mb-2 flex-row items-center justify-between rounded-xl border border-dashed bg-white px-4 py-3"
                  style={{ borderColor: COLORS.border }}
                >
                  <Text className="text-sm" style={{ color: COLORS.text }}>{u.name}</Text>
                  <Plus size={16} color={COLORS.primary} />
                </Pressable>
              ))}
            </View>
          )}
        </>
      )}
    </View>
  );
}