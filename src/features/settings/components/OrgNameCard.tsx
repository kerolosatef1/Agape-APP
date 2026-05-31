import React, { useState } from "react";
import { View, Text, Pressable } from "react-native";
import { useTranslation } from "react-i18next";
import { Pencil, Check, X } from "lucide-react-native";
import { Card, CardContent, Input, Button } from "@/shared/components";
import { COLORS } from "@/shared/constants/colors";
import { useToast } from "@/shared/hooks/useToast";
import { getErrorMessage } from "@/shared/lib/axios/axios.instance";
import { useEditOrgName } from "../hooks/organization.hooks";

export function OrgNameCard({ name }: { name: string }) {
  const { t } = useTranslation();
  const toast = useToast();
  const editName = useEditOrgName();
  const [editing, setEditing] = useState(false);
  const [value, setValue] = useState(name);

  const handleSave = async () => {
    if (value.trim().length < 2) return;
    try {
      await editName.mutateAsync({ organizationName: value.trim() });
      toast.success(t("settings.orgName.saveSuccess"));
      setEditing(false);
    } catch (e) {
      toast.error(getErrorMessage(e));
    }
  };

  return (
    <Card className="mb-4">
      <CardContent>
        <Text className="mb-3 text-base font-bold" style={{ color: COLORS.primary }}>
          {t("settings.orgName.title")}
        </Text>

        {editing ? (
          <View className="gap-2">
            <Input value={value} onChangeText={setValue} autoFocus />
            <View className="flex-row gap-2">
              <Button
                label={t("common.save")}
                size="sm" icon={<Check size={15} color="#fff" />}
                onPress={handleSave} loading={editName.isPending}
                className="flex-1"
              />
              <Button
                label={t("common.cancel")}
                size="sm" variant="outline"
                icon={<X size={15} color={COLORS.primary} />}
                onPress={() => { setValue(name); setEditing(false); }}
                className="flex-1"
              />
            </View>
          </View>
        ) : (
          <View className="flex-row items-center justify-between">
            <Text className="text-xl font-medium" style={{ color: COLORS.text }}>{name}</Text>
            <Pressable onPress={() => setEditing(true)} hitSlop={8} className="h-9 w-9 items-center justify-center rounded-lg active:bg-gray-100">
              <Pencil size={18} color={COLORS.primary} />
            </Pressable>
          </View>
        )}
      </CardContent>
    </Card>
  );
}