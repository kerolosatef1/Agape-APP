import React, { useEffect } from "react";
import { View, Text } from "react-native";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useTranslation } from "react-i18next";
import { Zap, Lock } from "lucide-react-native";
import { Dialog, FormField, Button } from "@/shared/components";
import { COLORS } from "@/shared/constants/colors";
import { useToast } from "@/shared/hooks/useToast";
import { getErrorMessage } from "@/shared/lib/axios/axios.instance";
import { makeActivateSchema, TActivateInput } from "../validation/seasons.validation";
import { useActivateSeason } from "../hooks/seasons.hooks";
import { ISeason } from "../types/seasons.types";

interface Props {
  open: boolean;
  onClose: () => void;
  season: ISeason | null;
}

export function ActivateSeasonDialog({ open, onClose, season }: Props) {
  const { t } = useTranslation();
  const toast = useToast();
  const activate = useActivateSeason();

  const { control, handleSubmit, reset } = useForm<TActivateInput>({
    resolver: zodResolver(makeActivateSchema(t)),
    defaultValues: { password: "" },
  });

  useEffect(() => {
    if (open) reset({ password: "" });
  }, [open, reset]);

  const onSubmit = async (data: TActivateInput) => {
    if (!season) return;
    try {
      await activate.mutateAsync({ id: season.seasonId, password: data.password });
      toast.success(t("seasons.toast.activateSuccess"));
      onClose();
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title={t("seasons.activate.title")}
      icon={<Zap size={18} color="#fff" />}
    >
      <View className="gap-4 pb-4">
        <Text className="text-sm text-gray-500">
          {t("seasons.activate.desc", { name: season?.seasonName ?? "" })}
        </Text>
        <FormField
          control={control}
          name="password"
          label={t("seasons.activate.password")}
          placeholder={t("seasons.activate.passwordPlaceholder")}
          icon={<Lock size={20} color={COLORS.textMuted} />}
          isPassword
        />
        <Button
          label={t("seasons.activate.submit")}
          onPress={handleSubmit(onSubmit)}
          loading={activate.isPending}
          variant="primary"
          size="lg"
          className="mt-2"
        />
      </View>
    </Dialog>
  );
}