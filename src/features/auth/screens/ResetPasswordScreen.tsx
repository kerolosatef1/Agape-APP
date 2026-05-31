import React, { useState } from "react";
import { View, Text, Alert } from "react-native";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { router, useLocalSearchParams } from "expo-router";
import { useTranslation } from "react-i18next";
import { Lock } from "lucide-react-native";
import { resetPasswordSchema, TResetPasswordInput } from "../validation/auth.validation";
import { authService } from "../services/auth.service";
import { useToast } from "@/shared/hooks/useToast";
import { AuthLayout } from "../components/AuthLayout";
import { AuthInput } from "../components/AuthInput";
import { GradientButton } from "../components/GradientButton";

export function ResetPasswordScreen() {
  const { t } = useTranslation();
  const toast = useToast();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const params = useLocalSearchParams<{ email?: string; token?: string }>();

  const { control, handleSubmit } = useForm<TResetPasswordInput>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: { password: "", confirmPassword: "" },
  });

  const onSubmit = async (data: TResetPasswordInput) => {
    if (!params.email || !params.token) {
      toast.error(t("auth.invalidLinkDesc"));
      return;
    }
    setIsSubmitting(true);
    try {
      await authService.resetPassword({ email: params.email, token: params.token, password: data.password });
      Alert.alert(t("common.success"), t("auth.resetSuccess"), [
        { text: t("auth.signIn"), onPress: () => router.replace("/(auth)/login") },
      ]);
    } catch (error: any) {
      const msg = error?.response?.data?.message || error?.response?.data;
      toast.error(typeof msg === "string" ? msg : t("auth.resetFailed"));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AuthLayout showVerse={false}>
      <Text className="mb-2 text-center text-2xl font-bold text-white">{t("auth.resetTitle")}</Text>
      <Text className="mb-6 text-center text-base" style={{ color: "rgba(255,255,255,0.6)" }}>{t("auth.resetDesc")}</Text>

      <View className="gap-4">
        <AuthInput control={control} name="password" label={t("auth.newPassword")}
          placeholder={t("auth.newPassword")} icon={<Lock size={20} color="rgba(255,255,255,0.5)" />} isPassword />
        <AuthInput control={control} name="confirmPassword" label={t("auth.confirmPassword")}
          placeholder={t("auth.confirmPassword")} icon={<Lock size={20} color="rgba(255,255,255,0.5)" />} isPassword />
        <GradientButton label={t("auth.resetButton")} onPress={handleSubmit(onSubmit)} loading={isSubmitting} />
      </View>
    </AuthLayout>
  );
}