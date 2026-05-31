import React, { useEffect, useState } from "react";
import { View, Text, Pressable } from "react-native";
import { useForm, Controller, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useTranslation } from "react-i18next";
import { Plus, Pencil, Package, User, FileText, ShoppingCart, DollarSign, ChevronDown } from "lucide-react-native";
import { Dialog, FormField, NumberField, Button, ClassSelect } from "@/shared/components";
import { COLORS } from "@/shared/constants/colors";
import { useToast } from "@/shared/hooks/useToast";
import { getErrorMessage } from "@/shared/lib/axios/axios.instance";
import { makeCantineSchema, TCantineInput } from "../validation/cantine.validation";
import { useAddCantine, useEditCantine } from "../hooks/cantine.hooks";
import { StockPickerDialog } from "./StockPickerDialog";
import { ICantine } from "../types/cantine.types";
import { IStock } from "@/features/stock/types/stock.types";

interface Props {
  open: boolean;
  onClose: () => void;
  editing?: ICantine | null;
}

export function CantineFormDialog({ open, onClose, editing }: Props) {
  const { t } = useTranslation();
  const toast = useToast();
  const addM = useAddCantine();
  const editM = useEditCantine();
  const isEdit = !!editing;

  const [pickerOpen, setPickerOpen] = useState(false);
  const [selectedStock, setSelectedStock] = useState<IStock | null>(null);

  const { control, handleSubmit, reset, setValue } = useForm<TCantineInput>({
    resolver: zodResolver(makeCantineSchema(t)),
    defaultValues: { classId: 0, nameVolunteer: "", stockId: 0, amount: 1, payAmount: 0, other: "" },
  });

  const amount = useWatch({ control, name: "amount" }) || 0;
  const payAmount = useWatch({ control, name: "payAmount" }) || 0;
  const total = selectedStock ? selectedStock.price * Number(amount) : 0;
  const remaining = total - Number(payAmount);

  useEffect(() => {
    if (open) {
      reset({
        classId: editing?.classId ?? 0,
        nameVolunteer: editing?.nameVolunteer ?? "",
        stockId: 0, // الباكيند مابيرجّعش stockId — لازم إعادة اختيار
        amount: 1,
        payAmount: editing?.payAmount ?? 0,
        other: "",
      });
      setSelectedStock(null);
    }
  }, [open, editing, reset]);

  const handleStockSelect = (stock: IStock) => {
    setSelectedStock(stock);
    setValue("stockId", stock.stockId, { shouldValidate: true });
    // ملء المدفوع بالسعر الكامل تلقائياً
    setValue("payAmount", stock.price * Number(amount || 1), { shouldValidate: true });
  };

  const onSubmit = async (data: TCantineInput) => {
    try {
      if (isEdit && editing) {
        await editM.mutateAsync({ id: editing.canteenId, payload: data });
        toast.success(t("cantine.toast.editSuccess"));
      } else {
        await addM.mutateAsync(data);
        toast.success(t("cantine.toast.addSuccess"));
      }
      onClose();
    } catch (e) { toast.error(getErrorMessage(e)); }
  };

  return (
    <>
      <Dialog
        open={open} onClose={onClose}
        title={isEdit ? t("cantine.edit.title") : t("cantine.add.title")}
        icon={isEdit ? <Pencil size={18} color="#fff" /> : <Plus size={18} color="#fff" />}
      >
        <View className="gap-4 pb-4">
          {/* اختيار الصنف */}
          <View>
            <Text className="mb-2 text-sm font-medium" style={{ color: COLORS.textSecondary }}>
              {t("cantine.form.item")}
            </Text>
            <Pressable
              onPress={() => setPickerOpen(true)}
              className="flex-row items-center justify-between rounded-xl border p-3"
              style={{ borderColor: COLORS.border }}
            >
              {selectedStock ? (
                <View className="flex-row items-center gap-3">
                  <View className="h-9 w-9 items-center justify-center rounded-lg" style={{ backgroundColor: "rgba(26,26,110,0.08)" }}>
                    <Package size={18} color={COLORS.primary} />
                  </View>
                  <View>
                    <Text className="font-semibold" style={{ color: COLORS.text }}>{selectedStock.itemName}</Text>
                    <Text className="text-xs text-gray-500">
                      {selectedStock.price.toLocaleString()} {t("cantine.currency")} · {t("cantine.picker.qty")}: {selectedStock.availableAmount}
                    </Text>
                  </View>
                </View>
              ) : (
                <Text className="text-sm text-gray-400">{t("cantine.form.itemPlaceholder")}</Text>
              )}
              <ChevronDown size={18} color={COLORS.textMuted} />
            </Pressable>
          </View>

          <FormField control={control} name="nameVolunteer"
            label={t("cantine.form.volunteer")} placeholder={t("cantine.form.volunteerPlaceholder")}
            icon={<User size={20} color={COLORS.textMuted} />} />

          <Controller control={control} name="classId"
            render={({ field: { value, onChange }, fieldState: { error } }) => (
              <ClassSelect value={value ? String(value) : ""} onChange={(v) => onChange(Number(v))} label={t("cantine.form.class")} error={error?.message} />
            )} />

          <View className="flex-row gap-3">
            <View className="flex-1">
              <NumberField control={control} name="amount" label={t("cantine.form.amount")} placeholder="1" icon={<ShoppingCart size={20} color={COLORS.textMuted} />} />
            </View>
            <View className="flex-1">
              <NumberField control={control} name="payAmount" label={t("cantine.form.payAmount")} placeholder="0" icon={<DollarSign size={20} color={COLORS.textMuted} />} />
            </View>
          </View>

          {/* الإجماليات الحية */}
          {selectedStock && (
            <View className="flex-row gap-2 rounded-xl p-3" style={{ backgroundColor: "rgba(26,26,110,0.04)" }}>
              <View className="flex-1 items-center">
                <Text className="text-[10px] uppercase text-gray-500">{t("cantine.form.total")}</Text>
                <Text className="text-base font-bold" style={{ color: COLORS.primary }}>{total.toLocaleString()}</Text>
              </View>
              <View className="flex-1 items-center">
                <Text className="text-[10px] uppercase text-gray-500">{t("cantine.form.paid")}</Text>
                <Text className="text-base font-bold" style={{ color: COLORS.success }}>{Number(payAmount).toLocaleString()}</Text>
              </View>
              <View className="flex-1 items-center">
                <Text className="text-[10px] uppercase text-gray-500">{t("cantine.form.remaining")}</Text>
                <Text className="text-base font-bold" style={{ color: remaining > 0 ? COLORS.error : COLORS.success }}>
                  {remaining.toLocaleString()}
                </Text>
              </View>
            </View>
          )}

          <FormField control={control} name="other"
            label={t("cantine.form.notes")} placeholder={t("cantine.form.notesPlaceholder")}
            icon={<FileText size={20} color={COLORS.textMuted} />} />

          <Button
            label={isEdit ? t("common.save") : t("cantine.form.submit")}
            onPress={handleSubmit(onSubmit)}
            loading={addM.isPending || editM.isPending}
            disabled={!selectedStock}
            size="lg" className="mt-2"
          />
        </View>
      </Dialog>

      <StockPickerDialog
        open={pickerOpen}
        onClose={() => setPickerOpen(false)}
        selectedStockId={selectedStock?.stockId ?? null}
        onSelect={handleStockSelect}
      />
    </>
  );
}