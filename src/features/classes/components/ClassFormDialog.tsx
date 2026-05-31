import React, { useEffect } from "react";
import { View } from "react-native";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useTranslation } from "react-i18next";
import { BookOpen, Hash, Plus, Pencil } from "lucide-react-native";
import { Dialog, FormField, Button } from "../../../shared/components";
import { COLORS } from "../../../shared/constants/colors";
import { useToast } from "../../../shared/hooks/useToast";
import { getErrorMessage } from "../../../shared/lib/axios/axios.instance";
import { makeClassSchema, TClassInput } from "../validation/classes.validation";
import { useAddClass, useUpdateClass } from "../hooks/classes.hooks";
import { IClass } from "../types/classes.types";

interface ClassFormDialogProps {
  open: boolean;
  onClose: () => void;
  editing?: IClass | null;
}

export function ClassFormDialog({ open, onClose, editing }: ClassFormDialogProps) {
  const { t } = useTranslation();
  const toast = useToast();
  const addMutation = useAddClass();
  const updateMutation = useUpdateClass();

  const isEdit = !!editing;

  const { control, handleSubmit, reset } = useForm<TClassInput>({
    resolver: zodResolver(makeClassSchema(t)),
    defaultValues: { className: "", classSerialNo: 0 },
  });

  // إعادة ضبط الفورم عند الفتح/تغيير العنصر
  useEffect(() => {
    if (open) {
      reset({
        className: editing?.className ?? "",
        classSerialNo: editing?.classSerialNo ?? 0,
      });
    }
  }, [open, editing, reset]);

  const onSubmit = async (data: TClassInput) => {
    try {
      if (isEdit && editing) {
        await updateMutation.mutateAsync({ id: editing.classId, payload: data });
        toast.success(t("classes.toast.editSuccess"));
      } else {
        await addMutation.mutateAsync(data);
        toast.success(t("classes.toast.addSuccess"));
      }
      onClose();
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  };

  const isPending = addMutation.isPending || updateMutation.isPending;

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title={isEdit ? t("classes.edit.title") : t("classes.add.title")}
      icon={
        isEdit ? <Pencil size={18} color="#fff" /> : <Plus size={18} color="#fff" />
      }
    >
      <View className="gap-4 pb-4">
        <FormField
          control={control}
          name="className"
          label={t("classes.add.name")}
          placeholder={t("classes.add.namePlaceholder")}
          icon={<BookOpen size={20} color={COLORS.textMuted} />}
        />
        <FormField
          control={control}
          name="classSerialNo"
          label={t("classes.add.serialNo")}
          placeholder={t("classes.add.serialNoPlaceholder")}
          icon={<Hash size={20} color={COLORS.textMuted} />}
          keyboardType="numeric"
        />
        <Button
          label={isEdit ? t("classes.edit.submit") : t("classes.add.submit")}
          onPress={handleSubmit(onSubmit)}
          loading={isPending}
          size="lg"
          className="mt-2"
        />
      </View>
    </Dialog>
  );
}