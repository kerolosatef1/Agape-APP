import React, { useState } from "react";
import { View, Text, Pressable, ScrollView, Alert } from "react-native";
import { useTranslation } from "react-i18next";
import { Mail, AtSign, User2, Pencil, LogOut } from "lucide-react-native";
import { Screen, PageTitle, Loader, Card, CardContent, Button } from "@/shared/components";
import { COLORS } from "@/shared/constants/colors";
import { usePermissions, ROLE_LABELS } from "@/shared/permissions";
import { useAppDispatch } from "@/shared/lib/rtk/hooks";
import { logoutThunk } from "@/features/auth/store/auth.slice"; // ظبّط المسار حسب مشروعك
import { useUserProfile } from "../hooks/profile.hooks";
import { ProfileImage } from "../components/ProfileImage";
import { EditNameDialog } from "../components/EditNameDialog";
import { EditEmailDialog } from "../components/EditEmailDialog";
import { LanguageSwitcher } from "../components/LanguageSwitcher";

export function ProfileScreen() {
  const { t, i18n } = useTranslation();
  const dispatch = useAppDispatch();
  const { can } = usePermissions();
  const { data: profile, isLoading } = useUserProfile();

  const [nameOpen, setNameOpen] = useState(false);
  const [emailOpen, setEmailOpen] = useState(false);

  const lang = i18n.language as "ar" | "en";
  const canEdit = can("PROFILE_EDIT");

  const handleLogout = () => {
    Alert.alert(
      t("profile.logout"),
      t("profile.logoutConfirm"),
      [
        { text: t("common.cancel"), style: "cancel" },
        { text: t("profile.logout"), style: "destructive", onPress: () => dispatch(logoutThunk()) },
      ]
    );
  };

  if (isLoading || !profile) return <Loader />;

  return (
    <Screen>
      <ScrollView contentContainerClassName="p-5 gap-4" showsVerticalScrollIndicator={false}>
        <PageTitle title={t("profile.title")} description={t("profile.desc")} />

        {/* صورة + اسم + أدوار */}
        <Card>
          <CardContent>
            <ProfileImage pathImg={profile.pathImg} userName={profile.name} />
            <View className="mt-4 items-center">
              <Text className="text-2xl font-bold" style={{ color: COLORS.primary }}>{profile.name}</Text>
              <Text className="text-sm text-gray-500">@{profile.userName}</Text>
              <View className="mt-3 flex-row flex-wrap justify-center gap-1.5">
                {profile.rules.map((role) => (
                  <View key={role} className="rounded-full px-2.5 py-1" style={{ backgroundColor: "rgba(196,148,61,0.15)" }}>
                    <Text className="text-xs font-medium" style={{ color: COLORS.gold }}>
                      {ROLE_LABELS[role]?.[lang] || role}
                    </Text>
                  </View>
                ))}
              </View>
            </View>
          </CardContent>
        </Card>

        {/* البيانات */}
        <Card>
          <CardContent>
            {/* الاسم */}
            <View className="flex-row items-center justify-between border-b border-border py-3">
              <View className="flex-row items-center gap-3">
                <View className="h-9 w-9 items-center justify-center rounded-lg" style={{ backgroundColor: "rgba(26,26,110,0.08)" }}>
                  <User2 size={16} color={COLORS.primary} />
                </View>
                <View>
                  <Text className="text-xs text-gray-500">{t("profile.fields.name")}</Text>
                  <Text className="font-medium" style={{ color: COLORS.text }}>{profile.name}</Text>
                </View>
              </View>
              {canEdit && (
                <Pressable onPress={() => setNameOpen(true)} hitSlop={6} className="h-9 w-9 items-center justify-center rounded-lg active:bg-gray-100">
                  <Pencil size={14} color={COLORS.textSecondary} />
                </Pressable>
              )}
            </View>

            {/* الإيميل */}
            <View className="flex-row items-center justify-between border-b border-border py-3">
              <View className="flex-row items-center gap-3">
                <View className="h-9 w-9 items-center justify-center rounded-lg" style={{ backgroundColor: "rgba(26,26,110,0.08)" }}>
                  <Mail size={16} color={COLORS.primary} />
                </View>
                <View>
                  <Text className="text-xs text-gray-500">{t("profile.fields.email")}</Text>
                  <Text className="font-medium" style={{ color: COLORS.text }}>{profile.email}</Text>
                </View>
              </View>
              {canEdit && (
                <Pressable onPress={() => setEmailOpen(true)} hitSlop={6} className="h-9 w-9 items-center justify-center rounded-lg active:bg-gray-100">
                  <Pencil size={14} color={COLORS.textSecondary} />
                </Pressable>
              )}
            </View>

            {/* اليوزرنيم (قراءة فقط) */}
            <View className="flex-row items-center gap-3 py-3">
              <View className="h-9 w-9 items-center justify-center rounded-lg" style={{ backgroundColor: "rgba(26,26,110,0.08)" }}>
                <AtSign size={16} color={COLORS.primary} />
              </View>
              <View>
                <Text className="text-xs text-gray-500">{t("profile.fields.username")}</Text>
                <Text className="font-medium" style={{ color: COLORS.text }}>@{profile.userName}</Text>
              </View>
            </View>
          </CardContent>
        </Card>

        <LanguageSwitcher />       
        <Button
          label={t("profile.logout")}
          variant="outline"
          icon={<LogOut size={16} color={COLORS.burgundy} />}
          onPress={handleLogout}
          className="mt-2"
        />
      </ScrollView>

      {canEdit && (
        <>
          <EditNameDialog open={nameOpen} onClose={() => setNameOpen(false)} currentName={profile.name} />
          <EditEmailDialog open={emailOpen} onClose={() => setEmailOpen(false)} currentEmail={profile.email} />
        </>
      )}
    </Screen>
  );
}