import React, { useEffect } from "react";
import { View, Text } from "react-native";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useTranslation } from "react-i18next";
import { Plus, Pencil, Award } from "lucide-react-native";
import { Dialog, FormField, Button, Input } from "@/shared/components";
import { COLORS } from "@/shared/constants/colors";
import { useToast } from "@/shared/hooks/useToast";
import { getErrorMessage } from "@/shared/lib/axios/axios.instance";
import {
  makePointScoreSchema,
  TPointScoreInput,
} from "../validation/point-score.validation";
import {
  useAddPointScore,
  useEditPointScore,
} from "../hooks/point-score.hooks";
import { IPointScore } from "../types/point-score.types";

interface Props {
  open: boolean;
  onClose: () => void;
  editing?: IPointScore | null;
}

type ScoreKey =
  | "topicScore"
  | "preparationScore"
  | "visitScore"
  | "attendClassScore"
  | "attendVolunteersMeetingScore"
  | "festivalwinScore"
  | "functionScore"
  | "festivalwinIsLeadScore";

export function PointScoreFormDialog({ open, onClose, editing }: Props) {
  const { t } = useTranslation();
  const toast = useToast();
  const addMutation = useAddPointScore();
  const editMutation = useEditPointScore();
  const isEdit = !!editing;

  const { control, handleSubmit, reset } = useForm<TPointScoreInput>({
    resolver: zodResolver(makePointScoreSchema(t)),
    defaultValues: {
      name: "",
      topicScore: 0,
      preparationScore: 0,
      visitScore: 0,
      attendClassScore: 0,
      attendVolunteersMeetingScore: 0,
      festivalwinScore: 0,
      functionScore: 0,
      festivalwinIsLeadScore: 0,
    },
  });

  useEffect(() => {
    if (open) {
      reset({
        name: editing?.name ?? "",
        topicScore: editing?.topicScore ?? 0,
        preparationScore: editing?.preparationScore ?? 0,
        visitScore: editing?.visitScore ?? 0,
        attendClassScore: editing?.attendClassScore ?? 0,
        attendVolunteersMeetingScore:
          editing?.attendVolunteersMeetingScore ?? 0,
        festivalwinScore: editing?.festivalwinScore ?? 0,
        functionScore: editing?.functionScore ?? 0,
        festivalwinIsLeadScore: editing?.festivalwinIsLeadScore ?? 0,
      });
    }
  }, [open, editing, reset]);

  const onSubmit = async (data: TPointScoreInput) => {
    try {
      if (isEdit && editing) {
        await editMutation.mutateAsync({
          id: editing.setPointScoreId,
          payload: data,
        });
        toast.success(t("pointScore.toast.editSuccess"));
      } else {
        await addMutation.mutateAsync(data);
        toast.success(t("pointScore.toast.addSuccess"));
      }
      onClose();
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  };

  const isPending = addMutation.isPending || editMutation.isPending;

  const scoreFields: { key: ScoreKey; label: string }[] = [
    { key: "topicScore", label: t("pointScore.fields.topic") },
    { key: "preparationScore", label: t("pointScore.fields.preparation") },
    { key: "visitScore", label: t("pointScore.fields.visit") },
    { key: "attendClassScore", label: t("pointScore.fields.classAttend") },
    {
      key: "attendVolunteersMeetingScore",
      label: t("pointScore.fields.meeting"),
    },
    { key: "festivalwinScore", label: t("pointScore.fields.festivalWin") },
    { key: "functionScore", label: t("pointScore.fields.function") },
    { key: "festivalwinIsLeadScore", label: t("pointScore.fields.leadWin") },
  ];

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title={isEdit ? t("pointScore.edit.title") : t("pointScore.add.title")}
      icon={
        isEdit ? (
          <Pencil size={18} color="#fff" />
        ) : (
          <Plus size={18} color="#fff" />
        )
      }
    >
      <View className="gap-4 pb-4">
        <FormField
          control={control}
          name="name"
          label={t("pointScore.fields.name")}
          placeholder={t("pointScore.fields.namePlaceholder")}
          icon={<Award size={20} color={COLORS.textMuted} />}
        />

        {/* شبكة الدرجات — صفّين */}
        <View className="flex-row flex-wrap" style={{ gap: 10 }}>
          {scoreFields.map(({ key, label }) => (
            <View key={key} style={{ width: "47%" }}>
              <Controller
                control={control}
                name={key}
                render={({
                  field: { value, onChange },
                  fieldState: { error },
                }) => (
                  <Input
                    label={label}
                    placeholder="0"
                    keyboardType="numeric"
                    value={value === 0 ? "" : String(value ?? "")}
                    onChangeText={(text) => {
                      const num =
                        text === "" ? 0 : Number(text.replace(/[^0-9]/g, ""));
                      onChange(isNaN(num) ? 0 : num);
                    }}
                    error={error?.message}
                  />
                )}
              />
            </View>
          ))}
        </View>

        <Button
          label={
            isEdit ? t("pointScore.edit.submit") : t("pointScore.add.submit")
          }
          onPress={handleSubmit(onSubmit)}
          loading={isPending}
          size="lg"
          className="mt-2"
        />
      </View>
    </Dialog>
  );
}
