import React, { useState } from "react";
import { View, Text } from "react-native";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Link, router } from "expo-router";
import { useTranslation } from "react-i18next";
import { Alert } from "react-native";
import { Building2, User, AtSign, Mail, Lock } from "lucide-react-native";
import { registerOrgSchema, TRegisterOrgInput } from "../validation/auth.validation";
import { authService } from "../services/auth.service";
import { Button } from "../../../shared/components";
import { AuthLayout } from "../components/AuthLayout";
import { GradientButton } from "../components/GradientButton";
import { AuthInput } from "../components/AuthInput";

export function RegisterScreen() {
  const { t } = useTranslation();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { control, handleSubmit } = useForm<TRegisterOrgInput>({
    resolver: zodResolver(registerOrgSchema),
    defaultValues: {
      nameOrganization: "", name: "", userName: "",
      email: "", password: "", confirmPassword: "",
    },
  });

  const onSubmit = async (data: TRegisterOrgInput) => {
    setIsSubmitting(true);
    try {
      const res = await authService.registerOrganization(data);
      if (res.succeeded || res.isAuthenticated) {
        Alert.alert(t("common.success"), t("auth.registerSuccess"), [
          { text: t("common.confirm"), onPress: () => router.replace("/(auth)/login") },
        ]);
      } else {
        Alert.alert(t("common.error"), res.message || t("auth.registerFailed"));
      }
    } catch (error: any) {
      const msg = error?.response?.data?.message || error?.response?.data;
      Alert.alert(t("common.error"), typeof msg === "string" ? msg : t("auth.registerFailed"));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AuthLayout compact>
      <Text className="mb-5 text-center text-2xl font-bold text-white">
        {t("auth.registerTitle")}
      </Text>

      <View className="gap-3.5">
        <AuthInput control={control} name="nameOrganization" label={t("auth.orgName")}
          placeholder={t("auth.orgName")} icon={<Building2 size={20} color="rgba(255,255,255,0.5)" />} />
        <AuthInput control={control} name="name" label={t("auth.fullName")}
          placeholder={t("auth.fullName")} icon={<User size={20} color="rgba(255,255,255,0.5)" />}
          autoCapitalize="words" />
        <AuthInput control={control} name="userName" label={t("auth.username")}
          placeholder={t("auth.username")} icon={<AtSign size={20} color="rgba(255,255,255,0.5)" />} />
        <AuthInput control={control} name="email" label={t("auth.email")}
          placeholder="example@email.com" icon={<Mail size={20} color="rgba(255,255,255,0.5)" />}
          keyboardType="email-address" />
        <AuthInput control={control} name="password" label={t("auth.password")}
          placeholder={t("auth.password")} icon={<Lock size={20} color="rgba(255,255,255,0.5)" />} isPassword />
        <AuthInput control={control} name="confirmPassword" label={t("auth.confirmPassword")}
          placeholder={t("auth.confirmPassword")} icon={<Lock size={20} color="rgba(255,255,255,0.5)" />} isPassword />

        <GradientButton label={t("auth.register")} onPress={handleSubmit(onSubmit)} loading={isSubmitting} />
      </View>

      <View className="mt-6 flex-row justify-center">
        <Text className="text-sm" style={{ color: "rgba(255,255,255,0.6)" }}>{t("auth.haveAccount")} </Text>
        <Link href="/(auth)/login">
          <Text className="text-sm font-bold" style={{ color: "#c4943d" }}>{t("auth.signIn")}</Text>
        </Link>
      </View>
    </AuthLayout>
  );
}