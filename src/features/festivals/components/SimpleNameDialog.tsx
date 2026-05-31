import React, { useEffect, useState } from "react";
import { View } from "react-native";
import { useTranslation } from "react-i18next";
import { Plus, Pencil } from "lucide-react-native";
import { Dialog, Input, Button } from "@/shared/components";

interface Props {
  open: boolean;
  onClose: () => void;
  onSubmit: (name: string) => void;
  initialName?: string;
  title: string;
  label: string;
  placeholder: string;
  submitLabel: string;
  loading?: boolean;
}

export function SimpleNameDialog({
  open, onClose, onSubmit, initialName = "",
  title, label, placeholder, submitLabel, loading,
}: Props) {
  const { t } = useTranslation();
  const [name, setName] = useState("");

  useEffect(() => {
    if (open) setName(initialName);
  }, [open, initialName]);

  const isEdit = !!initialName;

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title={title}
      icon={isEdit ? <Pencil size={18} color="#fff" /> : <Plus size={18} color="#fff" />}
    >
      <View className="gap-4 pb-4">
        <Input label={label} placeholder={placeholder} value={name} onChangeText={setName} />
        <Button
          label={submitLabel}
          onPress={() => name.trim() && onSubmit(name.trim())}
          loading={loading}
          disabled={!name.trim()}
          size="lg"
          className="mt-2"
        />
      </View>
    </Dialog>
  );
}