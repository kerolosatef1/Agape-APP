import React from "react";
import { View, Text, Share } from "react-native";
import { useTranslation } from "react-i18next";
import QRCode from "react-native-qrcode-svg";
import * as Clipboard from "expo-clipboard";
import { Copy, Share2 } from "lucide-react-native";
import { Card, CardContent, Button } from "@/shared/components";
import { COLORS } from "@/shared/constants/colors";
import { useToast } from "@/shared/hooks/useToast";

interface Props {
  organizationId: string;
  organizationName: string;
}

export function OrgQrCard({ organizationId, organizationName }: Props) {
  const { t } = useTranslation();
  const toast = useToast();

  // رابط التسجيل — عدّله للدومين الصح بتاع الويب لو مختلف
  const registerUrl = `https://agape-pied.vercel.app/register-user?org=${organizationId}`;

  const handleCopy = async () => {
    await Clipboard.setStringAsync(registerUrl);
    toast.success(t("settings.qr.copied"));
  };

  const handleShare = async () => {
    try {
      await Share.share({ message: `${t("settings.qr.shareText")} ${registerUrl}` });
    } catch { /* المستخدم لغى المشاركة */ }
  };

  return (
    <Card className="mb-4">
      <CardContent>
        <Text className="mb-1 text-base font-bold" style={{ color: COLORS.primary }}>
          {t("settings.qr.title")}
        </Text>
        <Text className="mb-4 text-xs text-gray-500">{t("settings.qr.description")}</Text>

        <View className="items-center">
          <View className="rounded-2xl bg-white p-4" style={{ borderWidth: 1, borderColor: COLORS.border }}>
            <QRCode value={organizationId} size={180} />
          </View>
          <Text className="mt-3 text-center text-[10px] text-gray-400" numberOfLines={1}>
            ID: {organizationId}
          </Text>

          <View className="mt-4 w-full flex-row gap-2">
            <Button
              label={t("settings.qr.copy")}
              size="sm" variant="outline"
              icon={<Copy size={15} color={COLORS.primary} />}
              onPress={handleCopy}
              className="flex-1"
            />
            <Button
              label={t("settings.qr.share")}
              size="sm" variant="outline"
              icon={<Share2 size={15} color={COLORS.primary} />}
              onPress={handleShare}
              className="flex-1"
            />
          </View>
        </View>
      </CardContent>
    </Card>
  );
}