import React, { useEffect } from "react";
import { View } from "react-native";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useTranslation } from "react-i18next";
import { Plus, Pencil, CalendarDays, Users } from "lucide-react-native";
import { Dialog, FormField, NumberField, Button } from "@/shared/components";
import { COLORS } from "@/shared/constants/colors";
import { useToast } from "@/shared/hooks/useToast";
import { getErrorMessage } from "@/shared/lib/axios/axios.instance";
import { makeMeetingSchema, TMeetingInput } from "../validation/volunteer-meetings.validation";
import { useAddMeeting, useEditMeeting } from "../hooks/volunteer-meetings.hooks";
import { IVolunteerMeeting } from "../types/volunteer-meetings.types";

interface Props {
  open: boolean;
  onClose: () => void;
  editing?: IVolunteerMeeting | null;
}

export function MeetingFormDialog({ open, onClose, editing }: Props) {
  const { t } = useTranslation();
  const toast = useToast();
  const addM = useAddMeeting();
  const editM = useEditMeeting();
  const isEdit = !!editing;

  const { control, handleSubmit, reset } = useForm<TMeetingInput>({
    resolver: zodResolver(makeMeetingSchema(t)),
    defaultValues: { description: "", attendanceCount: 0 },
  });

  useEffect(() => {
    if (open) reset({
      description: editing?.description ?? "",
      attendanceCount: editing?.attendanceCount ?? 0,
    });
  }, [open, editing, reset]);

  const onSubmit = async (data: TMeetingInput) => {
    try {
      if (isEdit && editing) {
        await editM.mutateAsync({ id: editing.volunteersMeetingId, payload: data });
        toast.success(t("volunteerMeetings.toast.editSuccess"));
      } else {
        await addM.mutateAsync(data);
        toast.success(t("volunteerMeetings.toast.addSuccess"));
      }
      onClose();
    } catch (e) { toast.error(getErrorMessage(e)); }
  };

  return (
    <Dialog
      open={open} onClose={onClose}
      title={isEdit ? t("volunteerMeetings.edit.title") : t("volunteerMeetings.add.title")}
      icon={isEdit ? <Pencil size={18} color="#fff" /> : <Plus size={18} color="#fff" />}
    >
      <View className="gap-4 pb-4">
        <FormField control={control} name="description"
          label={t("volunteerMeetings.form.description")} placeholder={t("volunteerMeetings.form.descriptionPlaceholder")}
          icon={<CalendarDays size={20} color={COLORS.textMuted} />} />
        <NumberField control={control} name="attendanceCount"
          label={t("volunteerMeetings.form.attendanceCount")} placeholder="0"
          icon={<Users size={20} color={COLORS.success} />} />
        <Button label={isEdit ? t("common.save") : t("volunteerMeetings.form.submit")}
          onPress={handleSubmit(onSubmit)} loading={addM.isPending || editM.isPending}
          size="lg" className="mt-2" />
      </View>
    </Dialog>
  );
}