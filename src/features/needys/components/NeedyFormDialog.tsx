import React, { useEffect, useState } from "react";
import { View, Text, Pressable, ScrollView, Platform } from "react-native";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useTranslation } from "react-i18next";
import DateTimePicker from "@react-native-community/datetimepicker";
import {
  Plus,
  Pencil,
  Baby,
  FileText,
  Calendar,
  ChevronDown,
} from "lucide-react-native";
import { Dialog, FormField, Button } from "@/shared/components";
import { COLORS } from "@/shared/constants/colors";
import { useToast } from "@/shared/hooks/useToast";
import { getErrorMessage } from "@/shared/lib/axios/axios.instance";
import { useAllChildren } from "@/features/children/hooks/children.hooks";
import { makeNeedySchema, TNeedyInput } from "../validation/needys.validation";
import { useAddNeedy, useEditNeedy } from "../hooks/needys.hooks";
import { toApiDate, fromApiDate } from "../utils/date";
import { INeedy } from "../types/needys.types";

interface Props {
  open: boolean;
  onClose: () => void;
  editing?: INeedy | null;
}

export function NeedyFormDialog({ open, onClose, editing }: Props) {
  const { t, i18n } = useTranslation();
  const toast = useToast();
  const addM = useAddNeedy();
  const editM = useEditNeedy();
  const { data: children } = useAllChildren();
  const isEdit = !!editing;

  const [childPickerOpen, setChildPickerOpen] = useState(false);
  const [date, setDate] = useState<Date>(new Date());
  const [showDatePicker, setShowDatePicker] = useState(false);

  const { control, handleSubmit, reset, watch, setValue } =
    useForm<TNeedyInput>({
      resolver: zodResolver(makeNeedySchema(t)),
      defaultValues: { chiledId: 0, description_visit: "" },
    });

  const selectedChildId = watch("chiledId");
  const selectedChild = children?.find(
    (c: any) => c.childId === selectedChildId,
  );

  useEffect(() => {
    if (open) {
      reset({
        chiledId: editing?.chiledId ?? 0,
        description_visit: editing?.description_visit ?? "",
      });
      setDate(editing ? fromApiDate(editing.visitDate) : new Date());
    }
  }, [open, editing, reset]);

  const onSubmit = async (data: TNeedyInput) => {
    const payload = { ...data, visitDate: toApiDate(date) };
    try {
      if (isEdit && editing) {
        await editM.mutateAsync({ id: editing.needyId, payload });
        toast.success(t("needys.toast.editSuccess"));
      } else {
        await addM.mutateAsync(payload);
        toast.success(t("needys.toast.addSuccess"));
      }
      onClose();
    } catch (e) {
      toast.error(getErrorMessage(e));
    }
  };

  const dateLabel = date.toLocaleDateString(
    i18n.language === "ar" ? "ar-EG" : "en-US",
    {
      day: "numeric",
      month: "long",
      year: "numeric",
    },
  );

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title={isEdit ? t("needys.edit.title") : t("needys.add.title")}
      icon={
        isEdit ? (
          <Pencil size={18} color="#fff" />
        ) : (
          <Plus size={18} color="#fff" />
        )
      }
    >
      <View className="gap-4 pb-4" style={{ maxHeight: 500 }}>
        <ScrollView showsVerticalScrollIndicator={false}>
          <View className="gap-4">
            {/* اختيار الطفل */}
            <View>
              <Text
                className="mb-2 text-sm font-medium"
                style={{ color: COLORS.textSecondary }}
              >
                {t("needys.form.child")}
              </Text>
              <Controller
                control={control}
                name="chiledId"
                render={({ fieldState: { error } }) => (
                  <View>
                    <Pressable
                      onPress={() => setChildPickerOpen((o) => !o)}
                      className="flex-row items-center justify-between rounded-xl border p-3"
                      style={{ borderColor: COLORS.border }}
                    >
                      <View className="flex-row items-center gap-2">
                        <Baby size={18} color={COLORS.textMuted} />
                        <Text
                          style={{
                            color: selectedChild
                              ? COLORS.text
                              : COLORS.textMuted,
                          }}
                        >
                          {selectedChild
                            ? selectedChild.chiledName
                            : t("needys.form.childPlaceholder")}
                        </Text>
                      </View>
                      <ChevronDown size={18} color={COLORS.textMuted} />
                    </Pressable>
                    {error && (
                      <Text
                        className="mt-1 text-xs"
                        style={{ color: COLORS.error }}
                      >
                        {error.message}
                      </Text>
                    )}
                  </View>
                )}
              />
              {childPickerOpen && (
                <View
                  className="mt-2 max-h-44 rounded-xl border"
                  style={{ borderColor: COLORS.border }}
                >
                  <ScrollView showsVerticalScrollIndicator={false}>
                    {children?.map((c: any) => (
                      <Pressable
                        key={c.childId}
                        onPress={() => {
                          setValue("chiledId", c.childId, {
                            shouldValidate: true,
                          });
                          setChildPickerOpen(false);
                        }}
                        className="border-b px-3 py-2.5"
                        style={{ borderColor: COLORS.border }}
                      >
                        <Text style={{ color: COLORS.text }}>{c.name}</Text>
                      </Pressable>
                    ))}
                  </ScrollView>
                </View>
              )}
            </View>

            {/* تاريخ الزيارة */}
            <View>
              <Text
                className="mb-2 text-sm font-medium"
                style={{ color: COLORS.textSecondary }}
              >
                {t("needys.form.visitDate")}
              </Text>
              <Pressable
                onPress={() => setShowDatePicker(true)}
                className="flex-row items-center justify-between rounded-xl border p-3"
                style={{ borderColor: COLORS.border }}
              >
                <View className="flex-row items-center gap-2">
                  <Calendar size={18} color={COLORS.textMuted} />
                  <Text style={{ color: COLORS.text }}>{dateLabel}</Text>
                </View>
              </Pressable>
              {showDatePicker && (
                <DateTimePicker
                  value={date}
                  mode="date"
                  display={Platform.OS === "ios" ? "spinner" : "default"}
                  onChange={(event, selected) => {
                    setShowDatePicker(Platform.OS === "ios"); // iOS يفضل ظاهر
                    if (selected) setDate(selected);
                  }}
                />
              )}
            </View>

            {/* وصف الزيارة */}
            <FormField
              control={control}
              name="description_visit"
              label={t("needys.form.description")}
              placeholder={t("needys.form.descriptionPlaceholder")}
              icon={<FileText size={20} color={COLORS.textMuted} />}
            />

            <Button
              label={isEdit ? t("common.save") : t("needys.form.submit")}
              onPress={handleSubmit(onSubmit)}
              loading={addM.isPending || editM.isPending}
              size="lg"
              className="mt-2"
            />
          </View>
        </ScrollView>
      </View>
    </Dialog>
  );
}
