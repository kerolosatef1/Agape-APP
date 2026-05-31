import React, { useState, useEffect } from "react";
import { View, Text, Pressable, ScrollView } from "react-native";
import { useTranslation } from "react-i18next";
import { UserPlus, Check } from "lucide-react-native";
import { Dialog, Button } from "../../../shared/components";
import { COLORS } from "../../../shared/constants/colors";
import { useToast } from "../../../shared/hooks/useToast";
import { getErrorMessage } from "../../../shared/lib/axios/axios.instance";
import { useAddClassUser } from "../hooks/classes.hooks";
import { useApprovedUsers } from "../../users/hooks/user.hooks";

interface AddClassUserDialogProps {
  open: boolean;
  onClose: () => void;
  classId: number | null;
}

export function AddClassUserDialog({ open, onClose, classId }: AddClassUserDialogProps) {
  const { t } = useTranslation();
  const toast = useToast();
  const addUser = useAddClassUser();
  const { data: approvedUsers } = useApprovedUsers();
  const [selectedUserId, setSelectedUserId] = useState("");

  useEffect(() => {
    if (open) setSelectedUserId("");
  }, [open]);

  const onSubmit = async () => {
    if (!selectedUserId || classId === null) return;
    try {
      await addUser.mutateAsync({ userId: selectedUserId, classId });
      toast.success(t("classes.toast.addUserSuccess"));
      onClose();
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title={t("classes.classUsers.addTitle")}
      icon={<UserPlus size={18} color="#fff" />}
    >
      <View className="pb-4">
        <Text className="mb-2 text-sm font-medium text-gray-700">
          {t("classes.classUsers.selectUser")}
        </Text>

        <ScrollView className="max-h-72" showsVerticalScrollIndicator={false}>
          <View className="gap-2">
            {approvedUsers?.map((user) => {
              const isActive = selectedUserId === user.id;
              return (
                <Pressable
                  key={user.id}
                  onPress={() => setSelectedUserId(user.id)}
                  className="flex-row items-center justify-between rounded-xl border-2 bg-white px-4 py-3"
                  style={{ borderColor: isActive ? COLORS.primary : COLORS.border }}
                >
                  <View className="flex-1">
                    <Text
                      className="text-base"
                      style={{
                        color: isActive ? COLORS.primary : COLORS.text,
                        fontWeight: isActive ? "700" : "400",
                      }}
                    >
                      {user.name}
                    </Text>
                    <Text className="text-xs text-gray-500">@{user.userName}</Text>
                  </View>
                  {isActive && <Check size={20} color={COLORS.primary} />}
                </Pressable>
              );
            })}
          </View>
        </ScrollView>

        <Button
          label={t("classes.classUsers.addSubmit")}
          onPress={onSubmit}
          loading={addUser.isPending}
          disabled={!selectedUserId}
          size="lg"
          className="mt-4"
        />
      </View>
    </Dialog>
  );
}