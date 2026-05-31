import React, { createContext, useContext, useState, useCallback } from "react";
import { Alert } from "react-native";
import * as Updates from "expo-updates";
import { useTranslation } from "react-i18next";
import { changeLanguage as applyLanguage, Language } from "../lib/i18n";

interface LanguageContextValue {
  language: Language;
  hasChosen: boolean;
  setLanguage: (lang: Language, opts?: { silentReload?: boolean }) => Promise<void>;
}

const LanguageContext = createContext<LanguageContextValue | null>(null);

async function safeReload(t: ReturnType<typeof useTranslation>["t"]) {
  try {
    await Updates.reloadAsync();
  } catch {
    // Expo Go أو dev: reloadAsync مش متاح — نطلب من المستخدم يعيد التشغيل يدوياً
    Alert.alert(
      t("profile.restartTitle"),
      t("profile.restartManual"),
      [{ text: t("common.confirm") }]
    );
  }
}

export function LanguageProvider({
  children,
  initialLanguage,
  initialHasChosen,
}: {
  children: React.ReactNode;
  initialLanguage: Language;
  initialHasChosen: boolean;
}) {
  const { t } = useTranslation();
  const [language, setLang] = useState<Language>(initialLanguage);
  const [hasChosen, setHasChosen] = useState(initialHasChosen);

  const setLanguage = useCallback(
    async (lang: Language, opts?: { silentReload?: boolean }) => {
      const { needsReload } = await applyLanguage(lang);
      setLang(lang);
      setHasChosen(true);

      if (needsReload) {
        if (opts?.silentReload) {
          await safeReload(t);
        } else {
          Alert.alert(
            t("profile.restartTitle"),
            t("profile.restartDesc"),
            [{ text: t("common.confirm"), onPress: () => safeReload(t) }]
          );
        }
      }
    },
    [t]
  );

  return (
    <LanguageContext.Provider value={{ language, hasChosen, setLanguage }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const ctx = useContext(LanguageContext);
  if (!ctx) throw new Error("useLanguage must be used within LanguageProvider");
  return ctx;
}