import React from "react";
import { View, Text, Pressable, ScrollView, Modal } from "react-native";
import { useTranslation } from "react-i18next";
import { useRouter } from "expo-router";
import { X, BellRing, UserPlus, ChevronLeft } from "lucide-react-native";
import { COLORS } from "@/shared/constants/colors";
import { useMyOrganization } from "@/features/settings/hooks/organization.hooks";
import { usePendingUsers } from "@/features/users/hooks/user.hooks";
import { Avatar } from "./Avatar";

interface Props {
  open: boolean;
  onClose: () => void;
}

export function NotificationSheet({ open, onClose }: Props) {
  const { t } = useTranslation();
  const router = useRouter();
  const { data: org } = useMyOrganization();
  const { data: pending } = usePendingUsers();

  const list = pending || [];

  const goUsers = () => { onClose(); router.push("/users"); };

  return (
    <Modal visible={open} transparent animationType="slide" onRequestClose={onClose}>
      <View style={{ flex: 1, justifyContent: "flex-end", backgroundColor: "rgba(0,0,0,0.4)" }}>
        <Pressable style={{ flex: 1 }} onPress={onClose} />

        <View style={{ backgroundColor: "#fff", borderTopLeftRadius: 24, borderTopRightRadius: 24, maxHeight: "80%", paddingBottom: 24 }}>
          {/* المقبض */}
          <View className="items-center pt-3 pb-1">
            <View style={{ width: 40, height: 4, borderRadius: 2, backgroundColor: "#d1d5db" }} />
          </View>

          {/* هيدر المكان (اسم + صورة) */}
          <View className="flex-row items-center justify-between px-5 py-4 border-b border-border">
            <View className="flex-row items-center gap-3">
              <Avatar path={org?.organizationImagePath} name={org?.organizationName} size={42} bg={COLORS.primary} />
              <View>
                <Text className="text-[10px] font-bold uppercase" style={{ color: COLORS.gold, letterSpacing: 1 }}>
                  {t("home.notifications.org")}
                </Text>
                <Text className="text-base font-bold" style={{ color: COLORS.primary }} numberOfLines={1}>
                  {org?.organizationName || t("auth.appName")}
                </Text>
              </View>
            </View>
            <Pressable onPress={onClose} hitSlop={8} className="h-8 w-8 items-center justify-center">
              <X size={20} color={COLORS.textMuted} />
            </Pressable>
          </View>

          {/* العنوان + العدد */}
          <View className="flex-row items-center gap-2 px-5 pt-4 pb-2">
            <BellRing size={16} color={COLORS.primary} />
            <Text className="text-sm font-bold" style={{ color: COLORS.text }}>
              {t("home.notifications.pending")} ({list.length})
            </Text>
          </View>

          <ScrollView showsVerticalScrollIndicator={false}>
            {list.length === 0 ? (
              <View className="items-center py-12">
                <View className="mb-3 h-16 w-16 items-center justify-center rounded-full" style={{ backgroundColor: "rgba(26,26,110,0.06)" }}>
                  <BellRing size={28} color={COLORS.textMuted} />
                </View>
                <Text className="text-sm text-gray-400">{t("home.notifications.empty")}</Text>
              </View>
            ) : (
              <View className="px-5 pt-1">
                {list.slice(0, 8).map((u: any) => (
                  <Pressable
                    key={u.id}
                    onPress={goUsers}
                    className="mb-2 flex-row items-center gap-3 rounded-2xl p-3"
                    style={{ backgroundColor: "rgba(196,148,61,0.06)", borderWidth: 1, borderColor: "rgba(196,148,61,0.18)" }}
                  >
                    <View className="h-10 w-10 items-center justify-center rounded-full" style={{ backgroundColor: "rgba(196,148,61,0.18)" }}>
                      <UserPlus size={18} color={COLORS.gold} />
                    </View>
                    <View className="flex-1">
                      <Text className="text-sm font-bold" style={{ color: COLORS.primary }}>{u.name}</Text>
                      <Text className="text-xs text-gray-500">@{u.userName} · {t("home.notifications.waiting")}</Text>
                    </View>
                    <ChevronLeft size={16} color={COLORS.textMuted} />
                  </Pressable>
                ))}

                {list.length > 0 && (
                  <Pressable onPress={goUsers} className="mt-1 items-center py-3">
                    <Text className="text-sm font-bold" style={{ color: COLORS.primary }}>
                      {t("home.notifications.viewAll")}
                    </Text>
                  </Pressable>
                )}
              </View>
            )}
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}