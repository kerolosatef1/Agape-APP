import React, { useState } from "react";
import { View, Text, Pressable } from "react-native";
import { useTranslation } from "react-i18next";
import { Church, Check, Globe } from "lucide-react-native";
import { useLanguage } from "../../../shared/providers/LanguageProvider";
import { Button } from "../../../shared/components";
import { COLORS } from "../../../shared/constants/colors";
import { Language } from "../../../shared/lib/i18n";
import { Screen } from "@/shared/components";
export function OnboardingScreen() {
  const { t } = useTranslation();
  const { setLanguage } = useLanguage();
  const [selected, setSelected] = useState<Language>("ar");
  const [submitting, setSubmitting] = useState(false);

  const onContinue = async () => {
    setSubmitting(true);
    // silentReload: لو اللغة اختلفت عن الحالية هيعمل reload تلقائي
    await setLanguage(selected, { silentReload: true });
    // لو ماحتاجش reload (نفس الاتجاه)، نكمل عادي للـ routing
    setSubmitting(false);
  };

  const options: { value: Language; label: string }[] = [
    { value: "ar", label: t("onboarding.arabic") },
    { value: "en", label: t("onboarding.english") },
  ];

  return (
    <View className="flex-1 bg-background px-6 pt-24">
      <View className="items-center">
        <View
          className="mb-4 h-20 w-20 items-center justify-center rounded-3xl"
          style={{ backgroundColor: "rgba(26,26,110,0.1)" }}
        >
          <Church size={44} color={COLORS.primary} />
        </View>
        <Text className="text-3xl font-bold" style={{ color: COLORS.primary }}>
          {t("auth.appName")}
        </Text>
      </View>

      <View className="mt-16 flex-row items-center gap-2">
        <Globe size={22} color={COLORS.gold} />
        <Text className="text-xl font-bold" style={{ color: COLORS.primary }}>
          {t("onboarding.chooseLanguage")}
        </Text>
      </View>
      <Text className="mt-1 text-sm text-gray-500">
        {t("onboarding.chooseLanguageDesc")}
      </Text>

      <View className="mt-6 gap-3">
        {options.map((opt) => {
          const isActive = selected === opt.value;
          return (
            <Pressable
              key={opt.value}
              onPress={() => setSelected(opt.value)}
              className="flex-row items-center justify-between rounded-2xl border-2 bg-white px-5 py-4"
              style={{ borderColor: isActive ? COLORS.primary : COLORS.border }}
            >
              <Text
                className="text-lg font-semibold"
                style={{ color: isActive ? COLORS.primary : COLORS.textSecondary }}
              >
                {opt.label}
              </Text>
              {isActive && (
                <View
                  className="h-6 w-6 items-center justify-center rounded-full"
                  style={{ backgroundColor: COLORS.primary }}
                >
                  <Check size={16} color="#fff" />
                </View>
              )}
            </Pressable>
          );
        })}
      </View>

      <Button
        label={t("onboarding.continue")}
        onPress={onContinue}
        loading={submitting}
        size="lg"
        className="mt-8"
      />
    </View>
  );
}