import React, { useState, useRef, useEffect } from "react";
import { View, Text, Animated } from "react-native";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Link } from "expo-router";
import { useTranslation } from "react-i18next";
import { Mail, CheckCircle2 } from "lucide-react-native";
import { forgotPasswordSchema, TForgotPasswordInput } from "../validation/auth.validation";
import { authService } from "../services/auth.service";
import { useToast } from "@/shared/hooks/useToast";
import { AuthLayout } from "../components/AuthLayout";
import { AuthInput } from "../components/AuthInput";
import { GradientButton } from "../components/GradientButton";

export function ForgotPasswordScreen() {
  const { t } = useTranslation();
  const toast = useToast();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [sent, setSent] = useState(false);
  const checkScale = useRef(new Animated.Value(0)).current;

  const { control, handleSubmit } = useForm<TForgotPasswordInput>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: { email: "" },
  });

  useEffect(() => {
    if (sent) Animated.spring(checkScale, { toValue: 1, friction: 5, useNativeDriver: true }).start();
  }, [sent]);

  const onSubmit = async (data: TForgotPasswordInput) => {
    setIsSubmitting(true);
    try {
      await authService.forgotPassword(data.email);
      setSent(true);
    } catch (error: any) {
      const msg = error?.response?.data?.message || error?.response?.data;
      toast.error(typeof msg === "string" ? msg : t("auth.resetFailed"));
    } finally {
      setIsSubmitting(false);
    }
  };

  if (sent) {
    return (
      <AuthLayout showVerse={false} compact>
        <View className="items-center">
          <Animated.View style={{ transform: [{ scale: checkScale }] }}>
            <View className="mb-5 h-24 w-24 items-center justify-center rounded-full" style={{ backgroundColor: "rgba(22,163,74,0.15)" }}>
              <CheckCircle2 size={56} color="#22c55e" />
            </View>
          </Animated.View>
          <Text className="text-center text-2xl font-bold text-white">{t("auth.checkEmail")}</Text>
          <Text className="mt-2 text-center text-base" style={{ color: "rgba(255,255,255,0.65)" }}>
            {t("auth.checkEmailDesc")}
          </Text>
          <View className="mt-8 w-full">
            <Link href="/(auth)/login" asChild>
              <GradientButton label={t("auth.backToLogin")} onPress={() => {}} variant="glass" />
            </Link>
          </View>
        </View>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout showVerse={false}>
      <Text className="mb-2 text-center text-2xl font-bold text-white">{t("auth.forgotTitle")}</Text>
      <Text className="mb-6 text-center text-base" style={{ color: "rgba(255,255,255,0.6)" }}>{t("auth.forgotDesc")}</Text>

      <View className="gap-4">
        <AuthInput control={control} name="email" label={t("auth.email")}
          placeholder="example@email.com" icon={<Mail size={20} color="rgba(255,255,255,0.5)" />}
          keyboardType="email-address" />
        <GradientButton label={t("auth.sendLink")} onPress={handleSubmit(onSubmit)} loading={isSubmitting} />
      </View>

      <View className="mt-6 flex-row justify-center">
        <Link href="/(auth)/login">
          <Text className="text-sm font-bold" style={{ color: "#c4943d" }}>{t("auth.backToLogin")}</Text>
        </Link>
      </View>
    </AuthLayout>
  );
}