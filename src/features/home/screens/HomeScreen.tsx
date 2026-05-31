import React from "react";
import { View, Text, Pressable, ScrollView } from "react-native";
import { useTranslation } from "react-i18next";
import { useRouter } from "expo-router";
import {
  BookOpen, Baby, ClipboardCheck, Calendar, Users, Shield, Award, Wallet,
  TrendingUp, PartyPopper, Package, Coffee, ClipboardList, CalendarDays,
  Heart, Settings, ShoppingCart, CheckCircle2, Sparkles,
} from "lucide-react-native";
import { Screen } from "@/shared/components";
import { usePermissions, PermissionKey } from "@/shared/permissions";
import { COLORS } from "@/shared/constants/colors";
import { HomeHeader } from "../components/HomeHeader";

// ألوان البلاطات
const C = {
  indigo: "#5b5bd6", indigoBg: "rgba(91,91,214,0.1)",
  gold: "#c4943d",  goldBg: "rgba(196,148,61,0.14)",
  green: "#16a34a", greenBg: "rgba(22,163,74,0.12)",
  rose: "#e11d48",  roseBg: "rgba(225,29,72,0.1)",
  teal: "#0d9488",  tealBg: "rgba(13,148,136,0.1)",
  primary: "#1a1a6e", primaryBg: "rgba(26,26,110,0.08)",
};

type IconCmp = React.ComponentType<{ size?: number; color?: string }>;

interface Item {
  key: string; route: string; Icon: IconCmp;
  titleKey: string; permission: PermissionKey;
  color: string; bg: string;
}
interface Section { key: string; titleKey: string; enKey: string; items: Item[]; }

const SECTIONS: Section[] = [
  {
    key: "service", titleKey: "home.sections.service", enKey: "service",
    items: [
      { key: "seasons", route: "/seasons", Icon: Calendar, titleKey: "nav.seasons", permission: "SEASONS_VIEW", color: C.gold, bg: C.goldBg },
      { key: "attendance", route: "/attendance", Icon: CheckCircle2, titleKey: "nav.attendance", permission: "ATTENDANCE_VIEW", color: C.green, bg: C.greenBg },
      { key: "classes", route: "/classes", Icon: BookOpen, titleKey: "nav.classes", permission: "CLASSES_VIEW", color: C.indigo, bg: C.indigoBg },
      { key: "children", route: "/children", Icon: Baby, titleKey: "nav.children", permission: "CHILDREN_VIEW", color: C.indigo, bg: C.indigoBg },
    ],
  },
  {
    key: "followup", titleKey: "home.sections.followup", enKey: "follow-up",
    items: [
      { key: "needys", route: "/needys", Icon: Heart, titleKey: "nav.needys", permission: "NEEDYS_VIEW", color: C.rose, bg: C.roseBg },
      { key: "tasks", route: "/tasks", Icon: ClipboardList, titleKey: "nav.tasks", permission: "TASKS_VIEW", color: C.indigo, bg: C.indigoBg },
      { key: "volunteerMeetings", route: "/volunteer-meetings", Icon: Users, titleKey: "nav.volunteerMeetings", permission: "VOLUNTEER_MEETING_VIEW", color: C.indigo, bg: C.indigoBg },
      { key: "volunteerActivity", route: "/volunteer-activity", Icon: ClipboardCheck, titleKey: "nav.volunteerActivity", permission: "VOLUNTEER_ACTIVITY_VIEW", color: C.teal, bg: C.tealBg },
    ],
  },
  {
    key: "festival", titleKey: "home.sections.festival", enKey: "festival",
    items: [
      { key: "pointScore", route: "/point-score", Icon: Award, titleKey: "nav.pointScore", permission: "POINT_SCORE_VIEW", color: C.indigo, bg: C.indigoBg },
      { key: "festival", route: "/festival", Icon: PartyPopper, titleKey: "nav.festival", permission: "FESTIVAL_VIEW", color: C.gold, bg: C.goldBg },
    ],
  },
  {
    key: "resources", titleKey: "home.sections.resources", enKey: "resources",
    items: [
      { key: "receive", route: "/receive", Icon: TrendingUp, titleKey: "nav.receive", permission: "RECEIVE_VIEW", color: C.indigo, bg: C.indigoBg },
      { key: "budget", route: "/budget", Icon: Wallet, titleKey: "nav.budget", permission: "BUDGET_ADD_VIEW", color: C.gold, bg: C.goldBg },
      { key: "cantine", route: "/cantine", Icon: ShoppingCart, titleKey: "nav.cantine", permission: "CANTINE_VIEW", color: C.green, bg: C.greenBg },
      { key: "stock", route: "/stock", Icon: Package, titleKey: "nav.stock", permission: "STOCK_VIEW", color: C.teal, bg: C.tealBg },
    ],
  },
  {
    key: "admin", titleKey: "home.sections.admin", enKey: "admin",
    items: [
      { key: "settings", route: "/settings", Icon: Settings, titleKey: "nav.settings", permission: "SETTINGS_VIEW", color: C.indigo, bg: C.indigoBg },
      { key: "permissions", route: "/permissions", Icon: Shield, titleKey: "nav.permissions", permission: "USERS_PERMISSIONS_VIEW", color: C.rose, bg: C.roseBg },
      { key: "users", route: "/users", Icon: Users, titleKey: "nav.users", permission: "USERS_VIEW", color: C.indigo, bg: C.indigoBg },
    ],
  },
];

export function HomeScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const { can } = usePermissions();

  // فلترة الأقسام والبلاطات بالـ permission
  const sections = SECTIONS
    .map((s) => ({ ...s, items: s.items.filter((i) => can(i.permission)) }))
    .filter((s) => s.items.length > 0);

  return (
    <Screen edgeTop={false}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 32 }}>
        <HomeHeader />

        <View className="px-5 pt-5">
          {sections.length === 0 && (
            <Text className="mt-10 text-center text-gray-400">{t("home.noAccess")}</Text>
          )}

          {sections.map((section) => (
            <View key={section.key} className="mb-6">
              {/* عنوان القسم */}
              <View className="mb-3 flex-row items-center justify-between">
                <Text className="text-base font-bold" style={{ color: COLORS.primary }}>
                  {t(section.titleKey)}
                </Text>
                <Text className="text-[10px] uppercase text-gray-400" style={{ letterSpacing: 1 }}>
                  {section.enKey}
                </Text>
              </View>

              {/* كارت أبيض فيه البلاطات */}
              <View
                className="rounded-3xl bg-white p-4"
                style={{ borderWidth: 1, borderColor: COLORS.border, shadowColor: "#000", shadowOpacity: 0.04, shadowRadius: 10, shadowOffset: { width: 0, height: 3 }, elevation: 1 }}
              >
                <View className="flex-row flex-wrap">
                  {section.items.map((item) => {
                    const { Icon } = item;
                    return (
                      <Pressable
                        key={item.key}
                        onPress={() => router.push(item.route as any)}
                        className="items-center"
                        style={{ width: "25%", paddingVertical: 8 }}
                      >
                        <View className="mb-1.5 items-center justify-center rounded-2xl" style={{ width: 56, height: 56, backgroundColor: item.bg }}>
                          <Icon size={24} color={item.color} />
                        </View>
                        <Text className="text-center text-[11px] font-medium" style={{ color: COLORS.text }} numberOfLines={2}>
                          {t(item.titleKey)}
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>
              </View>
            </View>
          ))}
        </View>
      </ScrollView>
    </Screen>
  );
}