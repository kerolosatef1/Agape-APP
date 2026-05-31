import React, { useEffect } from "react";
import { View } from "react-native";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useTranslation } from "react-i18next";
import { Plus, Pencil, Package, DollarSign, Hash } from "lucide-react-native";
import { Dialog, FormField, NumberField, Button } from "@/shared/components";
import { COLORS } from "@/shared/constants/colors";
import { useToast } from "@/shared/hooks/useToast";
import { getErrorMessage } from "@/shared/lib/axios/axios.instance";
import { makeStockSchema, TStockInput } from "../validation/stock.validation";
import { useAddStock, useEditStock } from "../hooks/stock.hooks";
import { IStock } from "../types/stock.types";

interface Props {
  open: boolean;
  onClose: () => void;
  editing?: IStock | null;
}

export function StockFormDialog({ open, onClose, editing }: Props) {
  const { t } = useTranslation();
  const toast = useToast();
  const addM = useAddStock();
  const editM = useEditStock();
  const isEdit = !!editing;

  const { control, handleSubmit, reset } = useForm<TStockInput>({
    resolver: zodResolver(makeStockSchema(t)),
    defaultValues: { itemName: "", price: 0, availableAmount: 0 },
  });

  useEffect(() => {
    if (open) reset({
      itemName: editing?.itemName ?? "",
      price: editing?.price ?? 0,
      availableAmount: editing?.availableAmount ?? 0,
    });
  }, [open, editing, reset]);

  const onSubmit = async (data: TStockInput) => {
    try {
      if (isEdit && editing) {
        await editM.mutateAsync({ id: editing.stockId, payload: data });
        toast.success(t("stock.toast.editSuccess"));
      } else {
        await addM.mutateAsync(data);
        toast.success(t("stock.toast.addSuccess"));
      }
      onClose();
    } catch (e) { toast.error(getErrorMessage(e)); }
  };

  return (
    <Dialog
      open={open} onClose={onClose}
      title={isEdit ? t("stock.edit.title") : t("stock.add.title")}
      icon={isEdit ? <Pencil size={18} color="#fff" /> : <Plus size={18} color="#fff" />}
    >
      <View className="gap-4 pb-4">
        <FormField control={control} name="itemName"
          label={t("stock.add.name")} placeholder={t("stock.add.namePlaceholder")}
          icon={<Package size={20} color={COLORS.textMuted} />} />
        <NumberField control={control} name="price"
          label={t("stock.add.price")} placeholder="0"
          icon={<DollarSign size={20} color={COLORS.textMuted} />} />
        <NumberField control={control} name="availableAmount"
          label={t("stock.add.amount")} placeholder="0"
          icon={<Hash size={20} color={COLORS.textMuted} />} />
        <Button label={isEdit ? t("common.save") : t("stock.add.submit")}
          onPress={handleSubmit(onSubmit)} loading={addM.isPending || editM.isPending}
          size="lg" className="mt-2" />
      </View>
    </Dialog>
  );
}