import React, { useState } from "react";
import { View, Text, Pressable } from "react-native";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Link, router } from "expo-router";
import { useTranslation } from "react-i18next";
import { User, Lock } from "lucide-react-native";
import { loginSchema, TLoginInput } from "../validation/auth.validation";
import { useAuth } from "../hooks/useAuth";
import { Button } from "../../../shared/components";
import { AuthLayout } from "../components/AuthLayout";
import { AuthInput } from "../components/AuthInput";
import { GradientButton } from "../components/GradientButton";
import { useToast } from "@/shared/hooks/useToast";
export function LoginScreen() {
  const { t } = useTranslation();
  const { login } = useAuth();
  const [isSubmitting, setIsSubmitting] = useState(false);
const toast = useToast();

  const { control, handleSubmit } = useForm<TLoginInput>({
  resolver: zodResolver(loginSchema),
  defaultValues: { username: "", password: "" },
  mode: "onTouched",   
});

  const onSubmit = async (data: TLoginInput) => {
  setIsSubmitting(true);
  try {
    await login(data);
  } catch (error: any) {
    const msg = typeof error === "string" ? error : t("auth.loginFailed");
    toast.error(msg);
  } finally {
    setIsSubmitting(false);
  }
};

  return (
    <AuthLayout>
      <View className="gap-4">
        <AuthInput
          control={control}
          name="username"
          label={t("auth.username")}
          placeholder={t("auth.usernamePlaceholder")}
          icon={<User size={20} color="rgba(255,255,255,0.5)" />}
        />
        <AuthInput
          control={control}
          name="password"
          label={t("auth.password")}
          placeholder={t("auth.passwordPlaceholder")}
          icon={<Lock size={20} color="rgba(255,255,255,0.5)" />}
          isPassword
        />

        <Link href="/(auth)/forgot-password" className="self-end">
          <Text className="text-sm font-medium" style={{ color: "#c4943d" }}>
            {t("auth.forgotPassword")}
          </Text>
        </Link>

        <GradientButton label={t("auth.signIn")} onPress={handleSubmit(onSubmit)} loading={isSubmitting} />

        {/* Join a church */}
        <View className="mt-1">
  <GradientButton label={t("auth.joinChurch")} onPress={() => router.push("/(auth)/register")} variant="glass" />
</View>
      </View>
    </AuthLayout>
  );
}