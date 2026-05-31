import React from "react";
import { ScrollView, Text } from "react-native";
import { useTranslation } from "react-i18next";
import { Screen, PageTitle, Loader, EmptyState } from "@/shared/components";
import { AlertCircle } from "lucide-react-native";
import { COLORS } from "@/shared/constants/colors";
import { useMyOrganization } from "../hooks/organization.hooks";
import { OrgNameCard } from "../components/OrgNameCard";
import { OrgImagePicker } from "../components/OrgImagePicker";
import { OrgQrCard } from "../components/OrgQrCard";

export function SettingsScreen() {
  const { t } = useTranslation();
  const { data, isLoading, isError } = useMyOrganization();

  if (isLoading) return <Loader />;

  if (isError || !data) {
    return (
      <Screen>
        <EmptyState icon={<AlertCircle size={28} color={COLORS.burgundy} />} title={t("settings.error")} />
      </Screen>
    );
  }

  return (
    <Screen>
      <ScrollView contentContainerClassName="p-5" showsVerticalScrollIndicator={false}>
        <PageTitle title={t("settings.title")} description={t("settings.desc")} />

        <Text className="mb-3 mt-4" />

        <OrgNameCard name={data.organizationName} />
        <OrgImagePicker imagePath={data.organizationImagePath} orgName={data.organizationName} />
        <OrgQrCard organizationId={data.organizationId} organizationName={data.organizationName} />
      </ScrollView>
    </Screen>
  );
}