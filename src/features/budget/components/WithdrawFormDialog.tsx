import React, { useEffect } from "react";
import { View } from "react-native";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useTranslation } from "react-i18next";
import { Plus, Pencil, HandCoins, FileText, DollarSign } from "lucide-react-native";
import { Dialog, FormField, NumberField, Button, ClassSelect } from "@/shared/components";
import { COLORS } from "@/shared/constants/colors";
import { useToast } from "@/shared/hooks/useToast";
import { getErrorMessage } from "@/shared/lib/axios/axios.instance";
import { makeWithdrawSchema, TWithdrawInput } from "../validation/budget.validation";
import { useAddWithdraw, useEditWithdraw } from "../hooks/budget.hooks";
import { IBudgetWithdraw } from "../types/budget.types";

interface Props {
  open: boolean;
  onClose: () => void;
  editing?: IBudgetWithdraw | null;
}

export function WithdrawFormDialog({ open, onClose, editing }: Props) {
  const { t } = useTranslation();
  const toast = useToast();
  const addM = useAddWithdraw();
  const editM = useEditWithdraw();
  const isEdit = !!editing;

  const { control, handleSubmit, reset } = useForm<TWithdrawInput>({
    resolver: zodResolver(makeWithdrawSchema(t)),
    defaultValues: { volunteerName: "", description: "", withdraw: 0, classId: 0 },
  });

  useEffect(() => {
    if (open) reset({
      volunteerName: editing?.volunteerName ?? "",
      description: editing?.description ?? "",
      withdraw: editing?.withdraw ?? 0,
      classId: editing?.classId ?? 0,
    });
  }, [open, editing, reset]);

  const onSubmit = async (data: TWithdrawInput) => {
    try {
      if (isEdit && editing) {
        await editM.mutateAsync({ id: editing.budgetWithdrawId, payload: data });
        toast.success(t("budget.toast.editSuccess"));
      } else {
        await addM.mutateAsync(data);
        toast.success(t("budget.toast.addSuccess"));
      }
      onClose();
    } catch (e) { toast.error(getErrorMessage(e)); }
  };

  return (
    <Dialog
      open={open} onClose={onClose}
      title={isEdit ? t("budget.withdraw.editTitle") : t("budget.withdraw.title")}
      icon={isEdit ? <Pencil size={18} color="#fff" /> : <Plus size={18} color="#fff" />}
    >
      <View className="gap-4 pb-4">
        <FormField control={control} name="volunteerName"
          label={t("budget.add.volunteerName")} placeholder={t("budget.add.volunteerNamePlaceholder")}
          icon={<HandCoins size={20} color={COLORS.textMuted} />} />
        <FormField control={control} name="description"
          label={t("budget.add.description")} placeholder={t("budget.add.descriptionPlaceholder")}
          icon={<FileText size={20} color={COLORS.textMuted} />} />
        <NumberField control={control} name="withdraw"
          label={t("budget.withdraw.amount")} placeholder="0"
          icon={<DollarSign size={20} color={COLORS.textMuted} />} />
        <Controller control={control} name="classId"
          render={({ field: { value, onChange }, fieldState: { error } }) => (
            <ClassSelect
              value={value ? String(value) : ""}
              onChange={(v) => onChange(Number(v))}
              label={t("budget.withdraw.class")}
              error={error?.message}
            />
          )} />
        <Button label={isEdit ? t("common.save") : t("budget.withdraw.submit")}
          onPress={handleSubmit(onSubmit)} loading={addM.isPending || editM.isPending}
          size="lg" className="mt-2" />
      </View>
    </Dialog>
  );
}