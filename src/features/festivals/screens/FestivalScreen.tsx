import React, { useState } from "react";
import { View, Text, Pressable, ScrollView } from "react-native";
import { useTranslation } from "react-i18next";
import { PartyPopper, Tag, Users, UserPlus } from "lucide-react-native";
import { Screen, PageTitle } from "@/shared/components";
import { COLORS } from "@/shared/constants/colors";
import { FestivalsTab } from "../components/FestivalsTab";
import { ClassificationsTab } from "../components/ClassificationsTab";
import { TeamsTab } from "../components/TeamsTab";
import { MembersTab } from "../components/MembersTab";
import { FestivalTab } from "../types/festivals.types";

const TABS: { key: FestivalTab; icon: React.ElementType; labelKey: string }[] = [
  { key: "festivals", icon: PartyPopper, labelKey: "festivalModule.tabs.festivals" },
  { key: "classifications", icon: Tag, labelKey: "festivalModule.tabs.classifications" },
  { key: "teams", icon: Users, labelKey: "festivalModule.tabs.teams" },
  { key: "members", icon: UserPlus, labelKey: "festivalModule.tabs.members" },
];

export function FestivalScreen() {
  const { t } = useTranslation();
  const [tab, setTab] = useState<FestivalTab>("festivals");

  return (
    <Screen>
      <View className="p-5 pb-0">
        <PageTitle title={t("festivalModule.title")} description={t("festivalModule.desc")} />

        {/* التبويبات */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} className="mt-4 flex-row">
          {TABS.map(({ key, icon: Icon, labelKey }) => {
            const active = tab === key;
            return (
              <Pressable
                key={key}
                onPress={() => setTab(key)}
                className="mr-2 flex-row items-center gap-1.5 rounded-full px-4 py-2"
                style={{ backgroundColor: active ? COLORS.primary : "rgba(26,26,110,0.06)" }}
              >
                <Icon size={15} color={active ? "#fff" : COLORS.primary} />
                <Text className="text-sm font-medium" style={{ color: active ? "#fff" : COLORS.primary }}>
                  {t(labelKey)}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>
      </View>

      <ScrollView contentContainerClassName="p-5 pt-4" showsVerticalScrollIndicator={false}>
        {tab === "festivals" && <FestivalsTab />}
        {tab === "classifications" && <ClassificationsTab />}
        {tab === "teams" && <TeamsTab />}
        {tab === "members" && <MembersTab />}
      </ScrollView>
    </Screen>
  );
}