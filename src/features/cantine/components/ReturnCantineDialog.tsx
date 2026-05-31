import React, { useEffect, useState } from "react";
import { View, Text, Pressable } from "react-native";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useTranslation } from "react-i18next";
import { RotateCcw, Package, User, FileText, ShoppingCart, ChevronDown } from "lucide-react-native";
import { Dialog, FormField, NumberField, Button, ClassSelect } from "@/shared/components";
import { COLORS } from "@/shared/constants/colors";
import { useToast } from "@/shared/hooks/useToast";
import { getErrorMessage } from "@/shared/lib/axios/axios.instance";
import { makeCantineSchema, TCantineInput } from "../validation/cantine.validation";
import { useReturnCantine } from "../hooks/cantine.hooks";
import { StockPickerDialog } from "./StockPickerDialog";
import { IStock } from "@/features/stock/types/stock.types";

interface Props {
  open: boolean;
  onClose: () => void;
}

export function ReturnCantineDialog({ open, onClose }: Props) {
  const { t } = useTranslation();
  const toast = useToast();
  const returnM = useReturnCantine();
  const [pickerOpen, setPickerOpen] = useState(false);
  const [selectedStock, setSelectedStock] = useState<IStock | null>(null);

  const { control, handleSubmit, reset, setValue } = useForm<TCantineInput>({
    resolver: zodResolver(makeCantineSchema(t)),
    defaultValues: { classId: 0, nameVolunteer: "", stockId: 0, amount: 1, payAmount: 0, other: "" },
  });

  useEffect(() => {
    if (open) {
      reset({ classId: 0, nameVolunteer: "", stockId: 0, amount: 1, payAmount: 0, other: "" });
      setSelectedStock(null);
    }
  }, [open, reset]);

  const handleStockSelect = (stock: IStock) => {
    setSelectedStock(stock);
    setValue("stockId", stock.stockId, { shouldValidate: true });
  };

  const onSubmit = async (data: TCantineInput) => {
    try {
      await returnM.mutateAsync(data);
      toast.success(t("cantine.toast.returnSuccess"));
      onClose();
    } catch (e) { toast.error(getErrorMessage(e)); }
  };

  return (
    <>
      <Dialog open={open} onClose={onClose} title={t("cantine.return.title")} icon={<RotateCcw size={18} color="#fff" />}>
        <View className="gap-4 pb-4">
          <Text className="text-sm text-gray-500">{t("cantine.return.desc")}</Text>

          {/* الصنف */}
          <Pressable
            onPress={() => setPickerOpen(true)}
            className="flex-row items-center justify-between rounded-xl border p-3"
            style={{ borderColor: COLORS.border }}
          >
            {selectedStock ? (
              <View className="flex-row items-center gap-3">
                <View className="h-9 w-9 items-center justify-center rounded-lg" style={{ backgroundColor: "rgba(139,26,58,0.1)" }}>
                  <Package size={18} color={COLORS.burgundy} />
                </View>
                <Text className="font-semibold" style={{ color: COLORS.text }}>{selectedStock.itemName}</Text>
              </View>
            ) : (
              <Text className="text-sm text-gray-400">{t("cantine.form.itemPlaceholder")}</Text>
            )}
            <ChevronDown size={18} color={COLORS.textMuted} />
          </Pressable>

          <FormField control={control} name="nameVolunteer"
            label={t("cantine.form.volunteer")} placeholder={t("cantine.form.volunteerPlaceholder")}
            icon={<User size={20} color={COLORS.textMuted} />} />

          <Controller control={control} name="classId"
            render={({ field: { value, onChange }, fieldState: { error } }) => (
              <ClassSelect value={value ? String(value) : ""} onChange={(v) => onChange(Number(v))} label={t("cantine.form.class")} error={error?.message} />
            )} />

          <NumberField control={control} name="amount"
            label={t("cantine.return.amountReturning")} placeholder="1"
            icon={<ShoppingCart size={20} color={COLORS.textMuted} />} />

          <FormField control={control} name="other"
            label={t("cantine.return.reason")} placeholder={t("cantine.return.reasonPlaceholder")}
            icon={<FileText size={20} color={COLORS.textMuted} />} />

          <Button
            label={t("cantine.return.submit")}
            onPress={handleSubmit(onSubmit)}
            loading={returnM.isPending}
            disabled={!selectedStock}
            variant="danger" size="lg" className="mt-2"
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