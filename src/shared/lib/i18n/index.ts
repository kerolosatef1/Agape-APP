import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import { I18nManager } from "react-native";
import * as SecureStore from "expo-secure-store";
import ar from "./ar";
import en from "./en";

const LANG_KEY = "app_language";

export type Language = "ar" | "en";

// نرجّع اللغة المحفوظة أو null (يعني اليوزر لسه ماختارش)
export async function getStoredLanguage(): Promise<Language | null> {
  const stored = await SecureStore.getItemAsync(LANG_KEY);
  if (stored === "ar" || stored === "en") return stored;
  return null;
}

// هل اليوزر اختار لغة قبل كده؟
export async function hasChosenLanguage(): Promise<boolean> {
  return (await getStoredLanguage()) !== null;
}

export async function initI18n() {
  const stored = await getStoredLanguage();
  // لو مفيش لغة، نبدأ بالعربي مؤقتاً لحد ما يختار في الـ onboarding
  const lang: Language = stored ?? "ar";
  const isRTL = lang === "ar";

  if (I18nManager.isRTL !== isRTL) {
    I18nManager.allowRTL(isRTL);
    I18nManager.forceRTL(isRTL);
  }

  await i18n.use(initReactI18next).init({
    resources: {
      ar: { translation: ar },
      en: { translation: en },
    },
    lng: lang,
    fallbackLng: "ar",
    interpolation: { escapeValue: false },
  });

  return i18n;
}

// تغيير اللغة (يحفظ + يضبط RTL، ويرجّع needsReload)
export async function changeLanguage(lang: Language) {
  await SecureStore.setItemAsync(LANG_KEY, lang);
  const isRTL = lang === "ar";
  const needsReload = I18nManager.isRTL !== isRTL;

  if (needsReload) {
    I18nManager.allowRTL(isRTL);
    I18nManager.forceRTL(isRTL);
  }

  await i18n.changeLanguage(lang);
  return { needsReload };
}

export default i18n;