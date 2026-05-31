import React, { useEffect } from "react";
import { View, Text, Pressable } from "react-native";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useTranslation } from "react-i18next";
import { Plus, Pencil, ClipboardList, Trophy } from "lucide-react-native";
import { Dialog, FormField, NumberField, Button } from "@/shared/components";
import { COLORS } from "@/shared/constants/colors";
import { useToast } from "@/shared/hooks/useToast";
import { getErrorMessage } from "@/shared/lib/axios/axios.instance";
import { makeTaskSchema, TTaskInput } from "../validation/tasks.validation";
import { useAddTask, useEditTask } from "../hooks/tasks.hooks";
import { ITask } from "../types/tasks.types";

interface Props {
  open: boolean;
  onClose: () => void;
  editing?: ITask | null;
}

export function TaskFormDialog({ open, onClose, editing }: Props) {
  const { t } = useTranslation();
  const toast = useToast();
  const addM = useAddTask();
  const editM = useEditTask();
  const isEdit = !!editing;

  const { control, handleSubmit, reset } = useForm<TTaskInput>({
    resolver: zodResolver(makeTaskSchema(t)),
    defaultValues: { taskDescription: "", status: false, taskScore: 0 },
  });

  useEffect(() => {
    if (open) reset({
      taskDescription: editing?.taskDescription ?? "",
      status: editing?.status ?? false,
      taskScore: editing?.taskScore ?? 0,
    });
  }, [open, editing, reset]);

  const onSubmit = async (data: TTaskInput) => {
    try {
      if (isEdit && editing) {
        await editM.mutateAsync({ id: editing.taskId, payload: data });
        toast.success(t("tasks.toast.editSuccess"));
      } else {
        await addM.mutateAsync(data);
        toast.success(t("tasks.toast.addSuccess"));
      }
      onClose();
    } catch (e) { toast.error(getErrorMessage(e)); }
  };

  return (
    <Dialog
      open={open} onClose={onClose}
      title={isEdit ? t("tasks.edit.title") : t("tasks.add.title")}
      icon={isEdit ? <Pencil size={18} color="#fff" /> : <Plus size={18} color="#fff" />}
    >
      <View className="gap-4 pb-4">
        <FormField control={control} name="taskDescription"
  label={t("tasks.form.description")} placeholder={t("tasks.form.descriptionPlaceholder")}
  icon={<ClipboardList size={20} color={COLORS.textMuted} />} />
        <NumberField control={control} name="taskScore"
          label={t("tasks.form.score")} placeholder="0"
          icon={<Trophy size={20} color={COLORS.gold} />} />

        {/* الحالة */}
        <Controller control={control} name="status"
          render={({ field: { value, onChange } }) => (
            <View>
              <Text className="mb-2 text-sm font-medium" style={{ color: COLORS.textSecondary }}>
                {t("tasks.form.status")}
              </Text>
              <View className="flex-row gap-2">
                <Pressable
                  onPress={() => onChange(false)}
                  className="flex-1 items-center rounded-xl border-2 py-3"
                  style={{
                    borderColor: !value ? COLORS.gold : COLORS.border,
                    backgroundColor: !value ? "rgba(196,148,61,0.1)" : "#fff",
                  }}
                >
                  <Text className="text-sm font-semibold" style={{ color: !value ? COLORS.gold : COLORS.textMuted }}>
                    {t("tasks.status.pending")}
                  </Text>
                </Pressable>
                <Pressable
                  onPress={() => onChange(true)}
                  className="flex-1 items-center rounded-xl border-2 py-3"
                  style={{
                    borderColor: value ? COLORS.success : COLORS.border,
                    backgroundColor: value ? "rgba(22,163,74,0.1)" : "#fff",
                  }}
                >
                  <Text className="text-sm font-semibold" style={{ color: value ? COLORS.success : COLORS.textMuted }}>
                    {t("tasks.status.done")}
                  </Text>
                </Pressable>
              </View>
            </View>
          )} />

        <Button label={isEdit ? t("common.save") : t("tasks.form.submit")}
          onPress={handleSubmit(onSubmit)} loading={addM.isPending || editM.isPending}
          size="lg" className="mt-2" />
      </View>
    </Dialog>
  );
}