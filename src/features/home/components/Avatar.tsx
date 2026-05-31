import React from "react";
import { View, Text, Image } from "react-native";
import { COLORS } from "@/shared/constants/colors";

const IMG = process.env.EXPO_PUBLIC_IMAGE_BASE_URL || "";

interface Props {
  path?: string | null;
  name?: string | null;
  size?: number;
  bg?: string;
  textColor?: string;
}

export function Avatar({ path, name, size = 44, bg = COLORS.gold, textColor = "#fff" }: Props) {
  const uri = path ? `${IMG}${path}` : null;
  const initial = (name?.trim()?.charAt(0) || "؟").toUpperCase();

  return (
    <View
      style={{ width: size, height: size, borderRadius: size / 2, backgroundColor: bg, overflow: "hidden", alignItems: "center", justifyContent: "center" }}
    >
      {uri ? (
        <Image source={{ uri }} style={{ width: "100%", height: "100%" }} resizeMode="cover" />
      ) : (
        <Text style={{ color: textColor, fontWeight: "800", fontSize: size * 0.4 }}>{initial}</Text>
      )}
    </View>
  );
}