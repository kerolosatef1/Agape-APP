import { Tabs } from "expo-router";
import { Home, User, Settings } from "lucide-react-native";
import { useTranslation } from "react-i18next";
import { usePermissions } from "@/shared/permissions";
import { COLORS } from "@/shared/constants/colors";

export default function DashboardLayout() {
  const { t } = useTranslation();
  const { can } = usePermissions();
  const canSettings = can("SETTINGS_VIEW");

  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: COLORS.gold,
        tabBarInactiveTintColor: "#888",
        tabBarStyle: {
          backgroundColor: "#fff",
          borderTopWidth: 0.5,
          borderTopColor: COLORS.border,
          height: 60,
          paddingBottom: 8,
          paddingTop: 4,
        },
        headerShown: false,
      }}
    >
      <Tabs.Screen
        name="index"
        options={{ title: t("nav.home"), tabBarIcon: ({ color, size }) => <Home size={size} color={color} /> }}
      />
      <Tabs.Screen
        name="profile"
        options={{ title: t("nav.profile"), tabBarIcon: ({ color, size }) => <User size={size} color={color} /> }}
      />
      <Tabs.Screen
        name="settings"
        options={{
          title: t("nav.settings"),
          tabBarIcon: ({ color, size }) => <Settings size={size} color={color} />,
          href: canSettings ? "/settings" : null,
        }}
      />

      {/* كل الصفحات مخفية من الـ tabs — بتتفتح من Home */}
      <Tabs.Screen name="classes" options={{ href: null }} />
      <Tabs.Screen name="children" options={{ href: null }} />
      <Tabs.Screen name="attendance/index" options={{ href: null }} />
      <Tabs.Screen name="attendance/[childId]" options={{ href: null }} />
      <Tabs.Screen name="users" options={{ href: null }} />
      <Tabs.Screen name="seasons" options={{ href: null }} />
      <Tabs.Screen name="needys" options={{ href: null }} />
      <Tabs.Screen name="point-score" options={{ href: null }} />
      <Tabs.Screen name="permissions" options={{ href: null }} />
      <Tabs.Screen name="budget" options={{ href: null }} />
      <Tabs.Screen name="members" options={{ href: null }} />
      <Tabs.Screen name="qr-scanner" options={{ href: null }} />
      <Tabs.Screen name="festival" options={{ href: null }} />
      <Tabs.Screen name="stock" options={{ href: null }} />
      <Tabs.Screen name="cantine" options={{ href: null }} />
      <Tabs.Screen name="tasks" options={{ href: null }} />
      <Tabs.Screen name="volunteer-activity" options={{ href: null }} />
      <Tabs.Screen name="volunteer-meetings" options={{ href: null }} />
      <Tabs.Screen name="receive" options={{ href: null }} />
    </Tabs>
  );
}