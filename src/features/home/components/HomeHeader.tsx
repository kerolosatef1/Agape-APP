import React, { useState } from "react";
import { View, Text, Pressable } from "react-native";
import { useTranslation } from "react-i18next";
import { LinearGradient } from "expo-linear-gradient";
import { Bell, Sparkles, Plus } from "lucide-react-native";
import { COLORS } from "@/shared/constants/colors";
import { useUserProfile } from "@/features/profile/hooks/profile.hooks";
import { useMyOrganization } from "@/features/settings/hooks/organization.hooks";
import { usePendingUsers } from "@/features/users/hooks/user.hooks";
import { usePermissions } from "@/shared/permissions";
import { Avatar } from "./Avatar";
import { NotificationSheet } from "./NotificationSheet";

export function HomeHeader() {
  const { t } = useTranslation();
  const { can } = usePermissions();
  const { data: profile } = useUserProfile();
  const { data: org } = useMyOrganization();
  const canSeeUsers = can("USERS_VIEW");
  const { data: pending } = usePendingUsers({ enabled: canSeeUsers });
  const [notifOpen, setNotifOpen] = useState(false);

  const hour = new Date().getHours();
  const greeting = hour < 12 ? t("home.morning") : hour < 18 ? t("home.afternoon") : t("home.evening");
  const pendingCount = pending?.length || 0;
  const userName = (profile?.name) || t("auth.appName");

  return (
    <>
      <LinearGradient
        colors={COLORS.gradientPrimary}
        start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
        style={{ paddingTop: 56, paddingBottom: 24, paddingHorizontal: 20, borderBottomLeftRadius: 28, borderBottomRightRadius: 28 }}
      >
        {/* الصف العلوي */}
        <View className="flex-row items-center justify-between">
          {/* جرس النوتيفيكيشن */}
          {canSeeUsers ? (
            <Pressable
              onPress={() => setNotifOpen(true)}
              className="h-11 w-11 items-center justify-center rounded-2xl"
              style={{ backgroundColor: "rgba(255,255,255,0.12)" }}
            >
              <Bell size={20} color="#fff" />
              {pendingCount > 0 && (
                <View
                  className="absolute items-center justify-center rounded-full"
                  style={{ top: -4, right: -4, minWidth: 20, height: 20, paddingHorizontal: 4, backgroundColor: COLORS.gold }}
                >
                  <Text className="text-[10px] font-bold text-white">{pendingCount > 9 ? "9+" : pendingCount}</Text>
                </View>
              )}
            </Pressable>
          ) : <View style={{ width: 44 }} />}

          {/* التحية + الاسم */}
          <View className="flex-1 items-center px-3">
            <View className="flex-row items-center gap-1">
              <Sparkles size={12} color="rgba(255,255,255,0.7)" />
              <Text className="text-xs" style={{ color: "rgba(255,255,255,0.7)" }}>{greeting}</Text>
            </View>
            <Text className="text-lg font-bold text-white" numberOfLines={1}>{userName}</Text>
          </View>

          {/* أفاتار المستخدم */}
          <Avatar path={profile?.pathImg} name={profile?.name} size={44} bg={COLORS.gold} />
        </View>

        {/* صف المكان (صورة + اسم) */}
        <View className="mt-3 flex-row items-center justify-center gap-2">
          <Avatar path={org?.organizationImagePath} name={org?.organizationName} size={22} bg="rgba(255,255,255,0.2)" />
          <Text className="text-xs" style={{ color: "rgba(255,255,255,0.65)" }} numberOfLines={1}>
            {org?.organizationName || t("auth.appName")}
          </Text>
        </View>

        {/* آية اليوم */}
        <View
          className="mt-4 flex-row items-center justify-between rounded-2xl p-4"
          style={{ backgroundColor: "rgba(255,255,255,0.08)", borderWidth: 1, borderColor: "rgba(255,255,255,0.12)" }}
        >
          <View className="flex-1">
            <Text className="text-[10px] font-bold uppercase" style={{ color: COLORS.gold, letterSpacing: 1 }}>
              {t("home.verseTitle")}
            </Text>
            <Text className="mt-1 text-sm italic text-white" numberOfLines={2}>{t("home.verseText")}</Text>
            <Text className="mt-0.5 text-[10px]" style={{ color: "rgba(255,255,255,0.5)" }}>{t("home.verseRef")}</Text>
          </View>
          <View className="h-9 w-9 items-center justify-center rounded-xl" style={{ backgroundColor: COLORS.gold }}>
            <Plus size={18} color="#fff" />
          </View>
        </View>
      </LinearGradient>

      <NotificationSheet open={notifOpen} onClose={() => setNotifOpen(false)} />
    </>
  );
}