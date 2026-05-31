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
import { makeReceiveSchema, TReceiveInput } from "../validation/receive.validation";
import { useAddReceive, useEditReceive } from "../hooks/receive.hooks";
import { IReceive } from "../types/receive.types";

interface Props {
  open: boolean;
  onClose: () => void;
  editing?: IReceive | null;
}

export function ReceiveFormDialog({ open, onClose, editing }: Props) {
  const { t } = useTranslation();
  const toast = useToast();
  const addM = useAddReceive();
  const editM = useEditReceive();
  const isEdit = !!editing;

  const { control, handleSubmit, reset } = useForm<TReceiveInput>({
    resolver: zodResolver(makeReceiveSchema(t)),
    defaultValues: { recieveFrom: "", description: "", moneyAmount: 0, classId: 0 },
  });

  useEffect(() => {
    if (open) reset({
      recieveFrom: editing?.recieveFrom ?? "",
      description: editing?.description ?? "",
      moneyAmount: editing?.moneyAmount ?? 0,
      classId: editing?.classId ?? 0,
    });
  }, [open, editing, reset]);

  const onSubmit = async (data: TReceiveInput) => {
    try {
      if (isEdit && editing) {
        await editM.mutateAsync({ id: editing.recieveId, payload: data });
        toast.success(t("receive.toast.editSuccess"));
      } else {
        await addM.mutateAsync(data);
        toast.success(t("receive.toast.addSuccess"));
      }
      onClose();
    } catch (e) { toast.error(getErrorMessage(e)); }
  };

  return (
    <Dialog
      open={open} onClose={onClose}
      title={isEdit ? t("receive.edit.title") : t("receive.add.title")}
      icon={isEdit ? <Pencil size={18} color="#fff" /> : <Plus size={18} color="#fff" />}
    >
      <View className="gap-4 pb-4">
        <FormField control={control} name="recieveFrom"
          label={t("receive.add.from")} placeholder={t("receive.add.fromPlaceholder")}
          icon={<HandCoins size={20} color={COLORS.textMuted} />} />
        <FormField control={control} name="description"
          label={t("receive.add.description")} placeholder={t("receive.add.descriptionPlaceholder")}
          icon={<FileText size={20} color={COLORS.textMuted} />} />
        <NumberField control={control} name="moneyAmount"
          label={t("receive.add.amount")} placeholder="0"
          icon={<DollarSign size={20} color={COLORS.textMuted} />} />
        <Controller control={control} name="classId"
          render={({ field: { value, onChange }, fieldState: { error } }) => (
            <ClassSelect
              value={value ? String(value) : ""}
              onChange={(v) => onChange(Number(v))}
              label={t("receive.add.class")}
              error={error?.message}
            />
          )} />
        <Button label={isEdit ? t("common.save") : t("receive.add.submit")}
          onPress={handleSubmit(onSubmit)} loading={addM.isPending || editM.isPending}
          size="lg" className="mt-2" />
      </View>
    </Dialog>
  );
}