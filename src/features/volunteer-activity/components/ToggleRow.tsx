import React from "react";
import { View, Text, Pressable } from "react-native";
import { COLORS } from "@/shared/constants/colors";

interface Props {
  label: string;
  icon: React.ReactNode;
  checked: boolean;
  onChange: (v: boolean) => void;
}

export function ToggleRow({ label, icon, checked, onChange }: Props) {
  return (
    <Pressable
      onPress={() => onChange(!checked)}
      className="flex-row items-center justify-between rounded-xl border-2 px-4 py-3"
      style={{
        borderColor: checked ? COLORS.primary : COLORS.border,
        backgroundColor: checked ? "rgba(26,26,110,0.05)" : "#fff",
      }}
    >
      <View className="flex-row items-center gap-2">
        {icon}
        <Text className="text-sm font-medium" style={{ color: COLORS.text }}>{label}</Text>
      </View>
      {/* switch */}
      <View
        className="h-6 w-11 rounded-full"
        style={{ backgroundColor: checked ? COLORS.primary : "#d1d5db", justifyContent: "center" }}
      >
        <View
          className="h-5 w-5 rounded-full bg-white"
          style={{ marginHorizontal: 2, alignSelf: checked ? "flex-end" : "flex-start" }}
        />
      </View>
    </Pressable>
  );
}