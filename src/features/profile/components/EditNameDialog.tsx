import React, { useEffect } from "react";
import { View } from "react-native";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useTranslation } from "react-i18next";
import { Pencil, User } from "lucide-react-native";
import { Dialog, FormField, Button } from "@/shared/components";
import { COLORS } from "@/shared/constants/colors";
import { useToast } from "@/shared/hooks/useToast";
import { getErrorMessage } from "@/shared/lib/axios/axios.instance";
import { makeNameSchema, TNameInput } from "../validation/profile.validation";
import { useChangeName } from "../hooks/profile.hooks";

interface Props {
  open: boolean;
  onClose: () => void;
  currentName: string;
}

export function EditNameDialog({ open, onClose, currentName }: Props) {
  const { t } = useTranslation();
  const toast = useToast();
  const changeName = useChangeName();

  const { control, handleSubmit, reset } = useForm<TNameInput>({
    resolver: zodResolver(makeNameSchema(t)),
    defaultValues: { name: currentName },
  });

  useEffect(() => {
    if (open) reset({ name: currentName });
  }, [open, currentName, reset]);

  const onSubmit = async (data: TNameInput) => {
    try {
      await changeName.mutateAsync(data.name);
      toast.success(t("profile.toast.nameUpdated"));
      onClose();
    } catch (e) { toast.error(getErrorMessage(e)); }
  };

  return (
    <Dialog open={open} onClose={onClose} title={t("profile.editName.title")} icon={<Pencil size={18} color="#fff" />}>
      <View className="gap-4 pb-4">
        <FormField control={control} name="name"
          label={t("profile.fields.name")} placeholder={t("profile.editName.placeholder")}
          icon={<User size={20} color={COLORS.textMuted} />} />
        <Button label={t("common.save")} onPress={handleSubmit(onSubmit)} loading={changeName.isPending} size="lg" className="mt-2" />
      </View>
    </Dialog>
  );
}