import React from "react";
import { View, Text, Pressable } from "react-native";
import { useTranslation } from "react-i18next";
import { COLORS } from "../../constants/colors";

interface GenderToggleProps {
  value: boolean; // true = ولد
  onChange: (v: boolean) => void;
  label?: string;
}

export function GenderToggle({ value, onChange, label }: GenderToggleProps) {
  const { t } = useTranslation();

  const options = [
    { val: true, label: t("children.boy") },
    { val: false, label: t("children.girl") },
  ];

  return (
    <View>
      {label && (
        <Text className="mb-1.5 text-sm font-medium text-gray-700">{label}</Text>
      )}
      <View className="flex-row gap-3">
        {options.map((opt) => {
          const active = value === opt.val;
          return (
            <Pressable
              key={String(opt.val)}
              onPress={() => onChange(opt.val)}
              className="flex-1 items-center rounded-xl border-2 py-3"
              style={{
                borderColor: active ? COLORS.primary : COLORS.border,
                backgroundColor: active ? "rgba(26,26,110,0.06)" : "#fff",
              }}
            >
              <Text
                className="text-base font-semibold"
                style={{ color: active ? COLORS.primary : COLORS.textSecondary }}
              >
                {opt.label}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}