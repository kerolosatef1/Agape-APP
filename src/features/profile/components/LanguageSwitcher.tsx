import React, { useState } from "react";
import { View, Text, Pressable } from "react-native";
import { useTranslation } from "react-i18next";
import { Languages, Check, RefreshCw } from "lucide-react-native";
import { Card, CardContent, Dialog, Button } from "@/shared/components";
import { COLORS } from "@/shared/constants/colors";
import { changeLanguage, type Language } from "@/shared/lib/i18n";

const LANGUAGES: { code: Language; label: string; native: string }[] = [
  { code: "ar", label: "Arabic", native: "العربية" },
  { code: "en", label: "English", native: "English" },
];

export function LanguageSwitcher() {
  const { t, i18n } = useTranslation();
  const [current, setCurrent] = useState(i18n.language);
  const [showRestart, setShowRestart] = useState(false);

  const handleChange = async (code: Language) => {
    if (code === current) return;
    const { needsReload } = await changeLanguage(code);
    setCurrent(code);
    if (needsReload) setShowRestart(true);
  };

  return (
    <>
      <Card>
        <CardContent>
          <View className="mb-3 flex-row items-center gap-2">
            <Languages size={18} color={COLORS.primary} />
            <Text className="text-base font-semibold" style={{ color: COLORS.primary }}>
              {t("profile.language.title")}
            </Text>
          </View>
          {LANGUAGES.map((lang) => {
            const active = current === lang.code;
            return (
              <Pressable
                key={lang.code}
                onPress={() => handleChange(lang.code)}
                className="mb-2 flex-row items-center justify-between rounded-xl border p-3"
                style={{
                  borderColor: active ? COLORS.primary : COLORS.border,
                  backgroundColor: active ? "rgba(26,26,110,0.04)" : "#fff",
                }}
              >
                <Text className="font-medium" style={{ color: COLORS.text }}>{lang.native}</Text>
                {active && (
                  <View className="h-6 w-6 items-center justify-center rounded-full" style={{ backgroundColor: COLORS.primary }}>
                    <Check size={14} color="#fff" />
                  </View>
                )}
              </Pressable>
            );
          })}
        </CardContent>
      </Card>

      {/* Dialog إعادة التشغيل (بدل Alert) */}
      <Dialog
        open={showRestart}
        onClose={() => setShowRestart(false)}
        title={t("profile.language.restartTitle")}
        icon={<RefreshCw size={18} color="#fff" />}
      >
        <View className="items-center gap-4 pb-4">
          <View className="h-16 w-16 items-center justify-center rounded-full" style={{ backgroundColor: "rgba(196,148,61,0.12)" }}>
            <RefreshCw size={30} color={COLORS.gold} />
          </View>
          <Text className="text-center text-base leading-6" style={{ color: COLORS.textSecondary }}>
            {t("profile.language.restartDesc")}
          </Text>
          <Button
            label={t("common.ok")}
            onPress={() => setShowRestart(false)}
            size="lg"
            className="mt-1"
          />
        </View>
      </Dialog>
    </>
  );
}