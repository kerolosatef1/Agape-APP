import React, { useEffect, useRef } from "react";
import { View, Text, Image, Animated, KeyboardAvoidingView, Platform, ScrollView } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useTranslation } from "react-i18next";
import { CrossPattern } from "./CrossPattern";

interface Props {
  children: React.ReactNode;
  showVerse?: boolean;
  compact?: boolean;
}

export function AuthLayout({ children, showVerse = true, compact = false }: Props) {
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();

  // قيم الحركة
  const logoScale = useRef(new Animated.Value(0.7)).current;
  const logoOpacity = useRef(new Animated.Value(0)).current;
  const logoY = useRef(new Animated.Value(20)).current;
  const verseOpacity = useRef(new Animated.Value(0)).current;
  const contentOpacity = useRef(new Animated.Value(0)).current;
  const contentY = useRef(new Animated.Value(30)).current;
const breathe = useRef(new Animated.Value(0)).current;
useEffect(() => {
  Animated.loop(
    Animated.sequence([
      Animated.timing(breathe, { toValue: 1, duration: 3000, useNativeDriver: true }),
      Animated.timing(breathe, { toValue: 0, duration: 3000, useNativeDriver: true }),
    ])
  ).start();
}, []);
const glowScale = breathe.interpolate({ inputRange: [0, 1], outputRange: [1, 1.15] });
const glowOpacity = breathe.interpolate({ inputRange: [0, 1], outputRange: [0.12, 0.22] });

  useEffect(() => {
    Animated.sequence([
      // 1) اللوجو يدخل (spring scale + fade + طلوع)
      Animated.parallel([
        Animated.spring(logoScale, { toValue: 1, friction: 6, tension: 40, useNativeDriver: true }),
        Animated.timing(logoOpacity, { toValue: 1, duration: 600, useNativeDriver: true }),
        Animated.spring(logoY, { toValue: 0, friction: 7, useNativeDriver: true }),
      ]),
      // 2) الآية تظهر
      Animated.timing(verseOpacity, { toValue: 1, duration: 450, useNativeDriver: true }),
    ]).start();

    // 3) المحتوى (الفورم) يطلع بعد تأخير بسيط
    Animated.parallel([
      Animated.timing(contentOpacity, { toValue: 1, duration: 600, delay: 350, useNativeDriver: true }),
      Animated.spring(contentY, { toValue: 0, friction: 8, delay: 350, useNativeDriver: true }),
    ]).start();
  }, []);

  return (
    <View className="flex-1">
      <LinearGradient
        colors={["#1f1f7a", "#16164f", "#0d0d33"]}
        start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
        style={{ position: "absolute", top: 0, left: 0, right: 0, bottom: 0 }}
      />
      <CrossPattern />

      <KeyboardAvoidingView className="flex-1" behavior={Platform.OS === "ios" ? "padding" : undefined}>
        <ScrollView
          contentContainerStyle={{ flexGrow: 1, justifyContent: "center", paddingHorizontal: 24, paddingTop: insets.top + 16, paddingBottom: insets.bottom + 24 }}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* اللوجو + الآية */}
          <View className="items-center" style={{ marginBottom: compact ? 24 : 40 }}>
            <Animated.View
  pointerEvents="none"
  style={{
    position: "absolute",
    width: 220, height: 220, borderRadius: 110,
    backgroundColor: "#c4943d",
    opacity: glowOpacity,
    transform: [{ scale: glowScale }],
  }}
/>
            <Animated.View style={{ opacity: logoOpacity, transform: [{ scale: logoScale }, { translateY: logoY }] }}>
              <Image
                source={require("../../../../assets/logo.png")}
                style={{ width: compact ? 130 : 170, height: compact ? 130 : 170, resizeMode: "contain" }}
              />
            </Animated.View>

            {showVerse && !compact && (
              <Animated.View style={{ opacity: verseOpacity, alignItems: "center" }}>
                <Text className="mt-2 text-center text-base italic" style={{ color: "rgba(255,255,255,0.85)" }}>
                  {t("auth.verse")}
                </Text>
                <Text className="mt-1.5 text-center text-xs" style={{ color: "rgba(196,148,61,0.9)" }}>
                  {t("auth.verseRef")}
                </Text>
              </Animated.View>
            )}
          </View>

          {/* المحتوى */}
          <Animated.View style={{ opacity: contentOpacity, transform: [{ translateY: contentY }] }}>
            {children}
          </Animated.View>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}