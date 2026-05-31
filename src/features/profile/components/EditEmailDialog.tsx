import React, { useEffect } from "react";
import { View } from "react-native";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useTranslation } from "react-i18next";
import { Pencil, Mail } from "lucide-react-native";
import { Dialog, FormField, Button } from "@/shared/components";
import { COLORS } from "@/shared/constants/colors";
import { useToast } from "@/shared/hooks/useToast";
import { getErrorMessage } from "@/shared/lib/axios/axios.instance";
import { makeEmailSchema, TEmailInput } from "../validation/profile.validation";
import { useChangeEmail } from "../hooks/profile.hooks";

interface Props {
  open: boolean;
  onClose: () => void;
  currentEmail: string;
}

export function EditEmailDialog({ open, onClose, currentEmail }: Props) {
  const { t } = useTranslation();
  const toast = useToast();
  const changeEmail = useChangeEmail();

  const { control, handleSubmit, reset } = useForm<TEmailInput>({
    resolver: zodResolver(makeEmailSchema(t)),
    defaultValues: { email: currentEmail },
  });

  useEffect(() => {
    if (open) reset({ email: currentEmail });
  }, [open, currentEmail, reset]);

  const onSubmit = async (data: TEmailInput) => {
    try {
      await changeEmail.mutateAsync(data.email);
      toast.success(t("profile.toast.emailUpdated"));
      onClose();
    } catch (e) { toast.error(getErrorMessage(e)); }
  };

  return (
    <Dialog open={open} onClose={onClose} title={t("profile.editEmail.title")} icon={<Pencil size={18} color="#fff" />}>
      <View className="gap-4 pb-4">
        <FormField control={control} name="email"
          label={t("profile.fields.email")} placeholder={t("profile.editEmail.placeholder")}
          icon={<Mail size={20} color={COLORS.textMuted} />}
          keyboardType="email-address" autoCapitalize="none" />
        <Button label={t("common.save")} onPress={handleSubmit(onSubmit)} loading={changeEmail.isPending} size="lg" className="mt-2" />
      </View>
    </Dialog>
  );
}