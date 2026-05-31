import React, { useState } from "react";
import { View, Text, Pressable, Image, Alert } from "react-native";
import { useTranslation } from "react-i18next";
import * as ImagePicker from "expo-image-picker";
import { Camera, Upload, Trash2, ImageIcon } from "lucide-react-native";
import { Card, CardContent, Button } from "@/shared/components";
import { COLORS } from "@/shared/constants/colors";
import { IMAGE_BASE_URL } from "@/shared/constants/config";
import { useToast } from "@/shared/hooks/useToast";
import { getErrorMessage } from "@/shared/lib/axios/axios.instance";
import { useEditOrgImage, useDeleteOrgImage } from "../hooks/organization.hooks";

interface Props {
  imagePath: string | null;
  orgName: string;
}

export function OrgImagePicker({ imagePath, orgName }: Props) {
  const { t } = useTranslation();
  const toast = useToast();
  const editImage = useEditOrgImage();
  const deleteImage = useDeleteOrgImage();
  const [preview, setPreview] = useState<string | null>(null);

  const displayImage = preview || (imagePath ? `${IMAGE_BASE_URL}${imagePath}` : null);

  // يحوّل نتيجة الـ picker لـ object الرفع
  const uploadAsset = async (asset: ImagePicker.ImagePickerAsset) => {
    setPreview(asset.uri);
    // استنتاج النوع والاسم من الـ uri
    const uriParts = asset.uri.split(".");
    const ext = uriParts[uriParts.length - 1].toLowerCase();
    const type = asset.mimeType || `image/${ext === "jpg" ? "jpeg" : ext}`;
    const name = asset.fileName || `org-image.${ext}`;

    try {
      await editImage.mutateAsync({ uri: asset.uri, name, type });
      toast.success(t("settings.image.uploadSuccess"));
    } catch (e) {
      toast.error(getErrorMessage(e));
      setPreview(null);
    }
  };

  const pickFromLibrary = async () => {
    const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!perm.granted) {
      Alert.alert(t("settings.image.permTitle"), t("settings.image.permLibrary"));
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });
    if (!result.canceled && result.assets[0]) uploadAsset(result.assets[0]);
  };

  const pickFromCamera = async () => {
    const perm = await ImagePicker.requestCameraPermissionsAsync();
    if (!perm.granted) {
      Alert.alert(t("settings.image.permTitle"), t("settings.image.permCamera"));
      return;
    }
    const result = await ImagePicker.launchCameraAsync({
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });
    if (!result.canceled && result.assets[0]) uploadAsset(result.assets[0]);
  };

  const handleDelete = async () => {
    try {
      await deleteImage.mutateAsync();
      setPreview(null);
      toast.success(t("settings.image.deleteSuccess"));
    } catch (e) {
      toast.error(getErrorMessage(e));
    }
  };

  const isBusy = editImage.isPending || deleteImage.isPending;

  return (
    <Card className="mb-4">
      <CardContent>
        <Text className="mb-3 text-base font-bold" style={{ color: COLORS.primary }}>
          {t("settings.image.title")}
        </Text>

        {/* الصورة */}
        <View className="items-center">
          <View
            className="h-40 w-40 items-center justify-center overflow-hidden rounded-2xl border-2 border-dashed"
            style={{ borderColor: COLORS.border, backgroundColor: "rgba(0,0,0,0.02)" }}
          >
            {displayImage ? (
              <Image source={{ uri: displayImage }} style={{ width: "100%", height: "100%" }} resizeMode="cover" />
            ) : (
              <ImageIcon size={36} color={COLORS.textMuted} />
            )}
          </View>

          {/* أزرار */}
          <View className="mt-4 w-full gap-2">
            <View className="flex-row gap-2">
              <Button
                label={t("settings.image.gallery")}
                size="sm" variant="outline"
                icon={<Upload size={15} color={COLORS.primary} />}
                onPress={pickFromLibrary}
                loading={isBusy}
                className="flex-1"
              />
              <Button
                label={t("settings.image.camera")}
                size="sm" variant="outline"
                icon={<Camera size={15} color={COLORS.primary} />}
                onPress={pickFromCamera}
                loading={isBusy}
                className="flex-1"
              />
            </View>
            {displayImage && (
              <Button
                label={t("settings.image.delete")}
                size="sm" variant="danger"
                icon={<Trash2 size={15} color="#fff" />}
                onPress={handleDelete}
                loading={deleteImage.isPending}
              />
            )}
          </View>
        </View>
      </CardContent>
    </Card>
  );
}