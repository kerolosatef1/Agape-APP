import React, { useEffect } from "react";
import { View } from "react-native";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useTranslation } from "react-i18next";
import { Plus, Pencil, Calendar, Lock } from "lucide-react-native";
import { Dialog, FormField, Button } from "@/shared/components";
import { COLORS } from "@/shared/constants/colors";
import { useToast } from "@/shared/hooks/useToast";
import { getErrorMessage } from "@/shared/lib/axios/axios.instance";
import { makeSeasonSchema, TSeasonInput } from "../validation/seasons.validation";
import { useAddSeason, useEditSeason } from "../hooks/seasons.hooks";
import { ISeason } from "../types/seasons.types";

interface Props {
  open: boolean;
  onClose: () => void;
  editing?: ISeason | null;
}

export function SeasonFormDialog({ open, onClose, editing }: Props) {
  const { t } = useTranslation();
  const toast = useToast();
  const addMutation = useAddSeason();
  const editMutation = useEditSeason();
  const isEdit = !!editing;

  const { control, handleSubmit, reset } = useForm<TSeasonInput>({
    resolver: zodResolver(makeSeasonSchema(t)),
    defaultValues: { name: "", password: "" },
  });

  useEffect(() => {
    if (open) reset({ name: editing?.seasonName ?? "", password: "" });
  }, [open, editing, reset]);

  const onSubmit = async (data: TSeasonInput) => {
    try {
      if (isEdit && editing) {
        await editMutation.mutateAsync({ id: editing.seasonId, payload: data });
        toast.success(t("seasons.toast.editSuccess"));
      } else {
        await addMutation.mutateAsync(data);
        toast.success(t("seasons.toast.addSuccess"));
      }
      onClose();
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  };

  const isPending = addMutation.isPending || editMutation.isPending;

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title={isEdit ? t("seasons.edit.title") : t("seasons.add.title")}
      icon={isEdit ? <Pencil size={18} color="#fff" /> : <Plus size={18} color="#fff" />}
    >
      <View className="gap-4 pb-4">
        <FormField
          control={control}
          name="name"
          label={t("seasons.add.name")}
          placeholder={t("seasons.add.namePlaceholder")}
          icon={<Calendar size={20} color={COLORS.textMuted} />}
        />
        <FormField
          control={control}
          name="password"
          label={isEdit ? t("seasons.edit.password") : t("seasons.add.password")}
          placeholder={t("seasons.add.passwordPlaceholder")}
          icon={<Lock size={20} color={COLORS.textMuted} />}
          isPassword
        />
        <Button
          label={isEdit ? t("seasons.edit.submit") : t("seasons.add.submit")}
          onPress={handleSubmit(onSubmit)}
          loading={isPending}
          size="lg"
          className="mt-2"
        />
      </View>
    </Dialog>
  );
}