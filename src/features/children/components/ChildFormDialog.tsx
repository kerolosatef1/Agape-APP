import React, { useEffect } from "react";
import { View, Text, Pressable, TextInput } from "react-native";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useTranslation } from "react-i18next";
import { Plus, Pencil, User, Check, Heart } from "lucide-react-native";
import {
  Dialog, FormField, Button, GenderToggle, ClassSelect,
} from "@/shared/components";
import { COLORS } from "@/shared/constants/colors";
import { useToast } from "@/shared/hooks/useToast";
import { getErrorMessage } from "@/shared/lib/axios/axios.instance";
import { makeChildSchema, TChildInput } from "../validation/children.validation";
import { useAddChild, useEditChild } from "../hooks/children.hooks";
import { IChild } from "../types/children.types";

interface ChildFormDialogProps {
  open: boolean;
  onClose: () => void;
  editing?: IChild | null;
}

export function ChildFormDialog({ open, onClose, editing }: ChildFormDialogProps) {
  const { t } = useTranslation();
  const toast = useToast();
  const addMutation = useAddChild();
  const editMutation = useEditChild();
  const isEdit = !!editing;

  const { control, handleSubmit, reset, watch, setValue } = useForm<TChildInput>({
    resolver: zodResolver(makeChildSchema(t)),
    mode: "onChange",
    defaultValues: {
      chiledName: "", gender: true, description: "", typeNeedy: false, classId: "",
    },
  });

  useEffect(() => {
    if (open) {
      reset({
        chiledName: editing?.chiledName ?? "",
        gender: editing?.gender ?? true,
        description: editing?.description ?? "",
        typeNeedy: editing?.typeNeedy ?? false,
        classId: editing ? String(editing.classId) : "",
      });
    }
  }, [open, editing, reset]);

  const onSubmit = async (data: TChildInput) => {
    const payload = {
      chiledName: data.chiledName,
      gender: data.gender,
      description: data.description || "",
      typeNeedy: data.typeNeedy,
      classId: Number(data.classId), // نص → رقم
    };
    try {
      if (isEdit && editing) {
        await editMutation.mutateAsync({ id: editing.chiledId, payload });
        toast.success(t("children.toast.editSuccess"));
      } else {
        await addMutation.mutateAsync(payload);
        toast.success(t("children.toast.addSuccess"));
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
      title={isEdit ? t("children.edit.title") : t("children.add.title")}
      icon={isEdit ? <Pencil size={18} color="#fff" /> : <Plus size={18} color="#fff" />}
    >
      <View className="gap-4 pb-4">
        <FormField
          control={control}
          name="chiledName"
          label={t("children.add.name")}
          placeholder={t("children.add.namePlaceholder")}
          icon={<User size={20} color={COLORS.textMuted} />}
        />

        {/* Gender */}
        <Controller
          control={control}
          name="gender"
          render={({ field: { value, onChange } }) => (
            <GenderToggle value={value} onChange={onChange} label={t("children.gender")} />
          )}
        />

        {/* Class */}
        <Controller
          control={control}
          name="classId"
          render={({ field: { value, onChange }, fieldState: { error } }) => (
            <ClassSelect value={value} onChange={onChange} error={error?.message} />
          )}
        />

        {/* Description */}
        <View>
          <Text className="mb-1.5 text-sm font-medium text-gray-700">
            {t("children.add.description")}
          </Text>
          <Controller
            control={control}
            name="description"
            render={({ field: { value, onChange } }) => (
              <TextInput
                className="rounded-xl border border-border bg-white px-3.5 py-3 text-base text-gray-900"
                placeholder={t("children.add.descriptionPlaceholder")}
                placeholderTextColor={COLORS.textMuted}
                value={value}
                onChangeText={onChange}
                multiline
                numberOfLines={3}
                textAlignVertical="top"
              />
            )}
          />
        </View>

        {/* Needy toggle */}
        <Controller
          control={control}
          name="typeNeedy"
          render={({ field: { value, onChange } }) => (
            <Pressable
              onPress={() => onChange(!value)}
              className="flex-row items-center gap-3 rounded-xl border border-border bg-white px-3.5 py-3"
            >
              <View
                className="h-6 w-6 items-center justify-center rounded-md border-2"
                style={{
                  borderColor: value ? COLORS.burgundy : COLORS.border,
                  backgroundColor: value ? COLORS.burgundy : "transparent",
                }}
              >
                {value && <Check size={15} color="#fff" />}
              </View>
              <Heart size={18} color={COLORS.burgundy} />
              <Text className="flex-1 text-base text-gray-700">
                {t("children.needyLabel")}
              </Text>
            </Pressable>
          )}
        />

        <Button
          label={isEdit ? t("children.edit.submit") : t("children.add.submit")}
          onPress={handleSubmit(onSubmit)}
          loading={isPending}
          size="lg"
          className="mt-2"
        />
      </View>
    </Dialog>
  );
}