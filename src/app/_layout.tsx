import "../../global.css";
import { useEffect, useState } from "react";
import { Slot, useRouter, useSegments } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { View, ActivityIndicator } from "react-native";

import Providers from "../shared/providers/Providers";
import { LanguageProvider } from "../shared/providers/LanguageProvider";
import { initI18n, getStoredLanguage, Language } from "../shared/lib/i18n";
import { useAppSelector, useAppDispatch } from "../shared/lib/rtk/hooks";
import { restoreSessionThunk } from "../features/auth/store/auth.slice";

function RootLayoutNav({ hasChosenLang }: { hasChosenLang: boolean }) {
  const segments = useSegments();
  const router = useRouter();
  const { userData, isLoading } = useAppSelector((state) => state.auth);
  const dispatch = useAppDispatch();


  useEffect(() => {
    dispatch(restoreSessionThunk());
  }, []);

  // Auth + onboarding guard
  useEffect(() => {
    if (isLoading) return;

    const inAuthGroup = segments[0] === "(auth)";
    const inOnboarding = segments[0] === "onboarding";

    if (!hasChosenLang) {
      if (!inOnboarding) router.replace("/onboarding");
      return;
    }

    if (!userData && !inAuthGroup) {
      router.replace("/(auth)/login");
      return;
    }

    if (userData && (inAuthGroup || inOnboarding)) {
      router.replace("/(dashboard)");
    }
  }, [userData, isLoading, segments, hasChosenLang]);

  // Show loading while restoring session
  if (isLoading) {
    return (
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  return <Slot />;
}

export default function RootLayout() {
  const [ready, setReady] = useState(false);
  const [initialLang, setInitialLang] = useState<Language>("ar");
  const [hasChosenLang, setHasChosenLang] = useState(false);

  // تهيئة الـ i18n وقراءة اللغة المحفوظة قبل عرض أي شاشة
  useEffect(() => {
    (async () => {
      await initI18n();
      const stored = await getStoredLanguage();
      setInitialLang(stored ?? "ar");
      setHasChosenLang(stored !== null);
      setReady(true);
    })();
  }, []);

  if (!ready) return null;

  return (
    <Providers>
      <LanguageProvider
        initialLanguage={initialLang}
        initialHasChosen={hasChosenLang}
      >
        <StatusBar style="auto" />
        <RootLayoutNav hasChosenLang={hasChosenLang} />
      </LanguageProvider>
    </Providers>
  );
}