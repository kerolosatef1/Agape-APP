import React from "react";
import { View, Text, Pressable, Image, ActivityIndicator } from "react-native";
import { useTranslation } from "react-i18next";
import * as ImagePicker from "expo-image-picker";
import { Camera, Trash2 } from "lucide-react-native";
import { Button } from "@/shared/components";
import { COLORS } from "@/shared/constants/colors";
import { useToast } from "@/shared/hooks/useToast";
import { getErrorMessage } from "@/shared/lib/axios/axios.instance";
import { useEditUserImage, useDeleteUserImage } from "../hooks/profile.hooks";

const IMG_BASE = process.env.EXPO_PUBLIC_IMAGE_BASE_URL || "";

interface Props {
  pathImg: string | null;
  userName: string;
}

export function ProfileImage({ pathImg, userName }: Props) {
  const { t } = useTranslation();
  const toast = useToast();
  const editImage = useEditUserImage();
  const deleteImage = useDeleteUserImage();

  const displayImage = pathImg ? `${IMG_BASE}${pathImg}` : null;
  const initial = userName.charAt(0).toUpperCase();

  const pick = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== "granted") {
      toast.error(t("profile.image.permissionDenied"));
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });
    if (result.canceled || !result.assets?.[0]) return;
    try {
      await editImage.mutateAsync(result.assets[0].uri);
      toast.success(t("profile.image.uploaded"));
    } catch (e) { toast.error(getErrorMessage(e)); }
  };

  const handleDelete = async () => {
    try {
      await deleteImage.mutateAsync();
      toast.success(t("profile.image.deleted"));
    } catch (e) { toast.error(getErrorMessage(e)); }
  };

  return (
    <View className="items-center">
      <Pressable
        onPress={pick}
        disabled={editImage.isPending}
        className="h-32 w-32 items-center justify-center overflow-hidden rounded-full"
        style={{ backgroundColor: COLORS.primary }}
      >
        {editImage.isPending ? (
          <ActivityIndicator color="#fff" />
        ) : displayImage ? (
          <Image source={{ uri: displayImage }} className="h-full w-full" resizeMode="cover" />
        ) : (
          <Text className="text-5xl font-bold text-white">{initial}</Text>
        )}
        {/* أيقونة الكاميرا فوق الصورة */}
        <View className="absolute bottom-1 right-1 h-9 w-9 items-center justify-center rounded-full border-2 border-white" style={{ backgroundColor: COLORS.gold }}>
          <Camera size={16} color="#fff" />
        </View>
      </Pressable>

      {displayImage && (
        <Button
          label={t("profile.image.delete")}
          size="sm" variant="ghost"
          icon={<Trash2 size={15} color={COLORS.burgundy} />}
          onPress={handleDelete}
          loading={deleteImage.isPending}
          fullWidth={false}
          className="mt-3"
        />
      )}
    </View>
  );
}