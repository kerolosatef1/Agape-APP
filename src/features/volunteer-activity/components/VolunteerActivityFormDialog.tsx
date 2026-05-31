import React, { useEffect, useState } from "react";
import { View, Text, Pressable, ScrollView } from "react-native";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useTranslation } from "react-i18next";
import { Plus, Pencil, User, BookOpen, GraduationCap, Home, FileText, ChevronDown } from "lucide-react-native";
import { Dialog, FormField, Button, ClassSelect } from "@/shared/components";
import { COLORS } from "@/shared/constants/colors";
import { useToast } from "@/shared/hooks/useToast";
import { getErrorMessage } from "@/shared/lib/axios/axios.instance";
import { usePermissions } from "@/shared/permissions";
import { useApprovedUsers } from "@/features/users/hooks/user.hooks";
import { makeVolunteerActivitySchema, TVolunteerActivityInput } from "../validation/volunteer-activity.validation";
import { useAddVolunteerActivity, useEditVolunteerActivity } from "../hooks/volunteer-activity.hooks";
import { ToggleRow } from "./ToggleRow";
import { IVolunteerActivity } from "../types/volunteer-activity.types";

interface Props {
  open: boolean;
  onClose: () => void;
  editing?: IVolunteerActivity | null;
}

export function VolunteerActivityFormDialog({ open, onClose, editing }: Props) {
  const { t } = useTranslation();
  const toast = useToast();
  const { can } = usePermissions();
  const { data: users } = useApprovedUsers({ enabled: can("USERS_VIEW") || can("VOLUNTEER_ACTIVITY_MANAGE") });
  const addM = useAddVolunteerActivity();
  const editM = useEditVolunteerActivity();
  const isEdit = !!editing;
  const [userPickerOpen, setUserPickerOpen] = useState(false);

  const { control, handleSubmit, reset, watch, setValue } = useForm<TVolunteerActivityInput>({
    resolver: zodResolver(makeVolunteerActivitySchema(t)),
    defaultValues: {
      userId: "", classId: 0, isTopic: false, topicName: "",
      attendClass: false, visitation: false, lessonPreparation: false,
    },
  });

  const isTopic = watch("isTopic");
  const selectedUserId = watch("userId");
  const selectedUser = users?.find((u) => u.id === selectedUserId);

  useEffect(() => {
    if (open) reset({
      userId: editing?.userId ?? "",
      classId: editing?.classId ?? 0,
      isTopic: editing?.isTopic ?? false,
      topicName: editing?.topicName ?? "",
      attendClass: editing?.attendClass ?? false,
      visitation: editing?.visitation ?? false,
      lessonPreparation: editing?.lessonPreparation ?? false,
    });
  }, [open, editing, reset]);

  const onSubmit = async (data: TVolunteerActivityInput) => {
    const payload = { ...data, topicName: data.topicName || "" };
    try {
      if (isEdit && editing) {
        await editM.mutateAsync({ id: editing.volunteerActivityId, payload });
        toast.success(t("volunteerActivity.toast.editSuccess"));
      } else {
        await addM.mutateAsync(payload);
        toast.success(t("volunteerActivity.toast.addSuccess"));
      }
      onClose();
    } catch (e) { toast.error(getErrorMessage(e)); }
  };

  return (
    <Dialog
      open={open} onClose={onClose}
      title={isEdit ? t("volunteerActivity.edit.title") : t("volunteerActivity.add.title")}
      icon={isEdit ? <Pencil size={18} color="#fff" /> : <Plus size={18} color="#fff" />}
    >
      <View className="gap-4 pb-4" style={{ maxHeight: 520 }}>
        <ScrollView showsVerticalScrollIndicator={false}>
          <View className="gap-4">
            {/* اختيار الخادم */}
            <View>
              <Text className="mb-2 text-sm font-medium" style={{ color: COLORS.textSecondary }}>
                {t("volunteerActivity.form.servant")}
              </Text>
              <Controller control={control} name="userId"
                render={({ fieldState: { error } }) => (
                  <>
                    <Pressable
                      onPress={() => setUserPickerOpen(!userPickerOpen)}
                      className="flex-row items-center justify-between rounded-xl border p-3"
                      style={{ borderColor: COLORS.border }}
                    >
                      <View className="flex-row items-center gap-2">
                        <User size={18} color={COLORS.textMuted} />
                        <Text style={{ color: selectedUser ? COLORS.text : COLORS.textMuted }}>
                          {selectedUser ? selectedUser.name : t("volunteerActivity.form.servantPlaceholder")}
                        </Text>
                      </View>
                      <ChevronDown size={18} color={COLORS.textMuted} />
                    </Pressable>
                    {error && <Text className="mt-1 text-xs" style={{ color: COLORS.error }}>{error.message}</Text>}
                  </>
                )} />
              {/* قائمة الخدّام */}
              {userPickerOpen && (
                <View className="mt-2 max-h-44 rounded-xl border" style={{ borderColor: COLORS.border }}>
                  <ScrollView showsVerticalScrollIndicator={false}>
                    {users?.map((u) => (
                      <Pressable
                        key={u.id}
                        onPress={() => { setValue("userId", u.id, { shouldValidate: true }); setUserPickerOpen(false); }}
                        className="border-b px-3 py-2.5"
                        style={{ borderColor: COLORS.border }}
                      >
                        <Text style={{ color: COLORS.text }}>{u.name}</Text>
                        <Text className="text-xs text-gray-400">@{u.userName}</Text>
                      </Pressable>
                    ))}
                  </ScrollView>
                </View>
              )}
            </View>

            {/* الفصل */}
            <Controller control={control} name="classId"
              render={({ field: { value, onChange }, fieldState: { error } }) => (
                <ClassSelect value={value ? String(value) : ""} onChange={(v) => onChange(Number(v))} label={t("volunteerActivity.form.class")} error={error?.message} />
              )} />

            {/* toggles */}
            <Controller control={control} name="attendClass"
              render={({ field: { value, onChange } }) => (
                <ToggleRow label={t("volunteerActivity.form.attendClass")} icon={<GraduationCap size={16} color={COLORS.success} />} checked={value} onChange={onChange} />
              )} />
            <Controller control={control} name="visitation"
              render={({ field: { value, onChange } }) => (
                <ToggleRow label={t("volunteerActivity.form.visitation")} icon={<Home size={16} color={COLORS.burgundy} />} checked={value} onChange={onChange} />
              )} />
            <Controller control={control} name="lessonPreparation"
              render={({ field: { value, onChange } }) => (
                <ToggleRow label={t("volunteerActivity.form.lessonPreparation")} icon={<FileText size={16} color={COLORS.gold} />} checked={value} onChange={onChange} />
              )} />
            <Controller control={control} name="isTopic"
              render={({ field: { value, onChange } }) => (
                <ToggleRow label={t("volunteerActivity.form.isTopic")} icon={<BookOpen size={16} color={COLORS.primary} />} checked={value} onChange={onChange} />
              )} />

            {/* اسم الموضوع (شرطي) */}
            {isTopic && (
              <FormField control={control} name="topicName"
                label={t("volunteerActivity.form.topicName")} placeholder={t("volunteerActivity.form.topicNamePlaceholder")}
                icon={<BookOpen size={20} color={COLORS.textMuted} />} />
            )}

            <Button label={isEdit ? t("common.save") : t("volunteerActivity.form.submit")}
              onPress={handleSubmit(onSubmit)} loading={addM.isPending || editM.isPending}
              size="lg" className="mt-2" />
          </View>
        </ScrollView>
      </View>
    </Dialog>
  );
}