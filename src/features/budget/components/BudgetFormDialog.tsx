import React, { useEffect } from "react";
import { View } from "react-native";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useTranslation } from "react-i18next";
import { Plus, Pencil, HandCoins, FileText, DollarSign } from "lucide-react-native";
import { Dialog, FormField, NumberField, Button } from "@/shared/components";
import { COLORS } from "@/shared/constants/colors";
import { useToast } from "@/shared/hooks/useToast";
import { getErrorMessage } from "@/shared/lib/axios/axios.instance";
import { makeBudgetSchema, TBudgetInput } from "../validation/budget.validation";
import { useAddBudget, useEditBudget } from "../hooks/budget.hooks";
import { IBudgetAdd } from "../types/budget.types";

interface Props {
  open: boolean;
  onClose: () => void;
  editing?: IBudgetAdd | null;
}

export function BudgetFormDialog({ open, onClose, editing }: Props) {
  const { t } = useTranslation();
  const toast = useToast();
  const addM = useAddBudget();
  const editM = useEditBudget();
  const isEdit = !!editing;

  const { control, handleSubmit, reset } = useForm<TBudgetInput>({
    resolver: zodResolver(makeBudgetSchema(t)),
    defaultValues: { volunteerName: "", description: "", moneyAdd: 0 },
  });

  useEffect(() => {
    if (open) reset({
      volunteerName: editing?.volunteerName ?? "",
      description: editing?.description ?? "",
      moneyAdd: editing?.moneyAdd ?? 0,
    });
  }, [open, editing, reset]);

  const onSubmit = async (data: TBudgetInput) => {
    try {
      if (isEdit && editing) {
        await editM.mutateAsync({ id: editing.budgetAddId, payload: data });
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
      title={isEdit ? t("budget.add.editTitle") : t("budget.add.title")}
      icon={isEdit ? <Pencil size={18} color="#fff" /> : <Plus size={18} color="#fff" />}
    >
      <View className="gap-4 pb-4">
        <FormField control={control} name="volunteerName"
          label={t("budget.add.volunteerName")} placeholder={t("budget.add.volunteerNamePlaceholder")}
          icon={<HandCoins size={20} color={COLORS.textMuted} />} />
        <FormField control={control} name="description"
          label={t("budget.add.description")} placeholder={t("budget.add.descriptionPlaceholder")}
          icon={<FileText size={20} color={COLORS.textMuted} />} />
        <NumberField control={control} name="moneyAdd"
          label={t("budget.add.amount")} placeholder="0"
          icon={<DollarSign size={20} color={COLORS.textMuted} />} />
        <Button label={isEdit ? t("common.save") : t("budget.add.submit")}
          onPress={handleSubmit(onSubmit)} loading={addM.isPending || editM.isPending}
          size="lg" className="mt-2" />
      </View>
    </Dialog>
  );
}