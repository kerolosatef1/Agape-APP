import React from "react";
import { View, Text, Pressable, ScrollView } from "react-native";
import { useTranslation } from "react-i18next";
import { COLORS } from "@/shared/constants/colors";
import { useAllClasses } from "@/features/classes/hooks/classes.hooks";

interface ClassSelectProps {
  value: string;
  onChange: (value: string) => void;
  label?: string;
  error?: string;
  /** يضيف خيار "كل الفصول" بقيمة فاضية — مفيد للفلترة */
  allowAll?: boolean;
}

export function ClassSelect({ value, onChange, label, error, allowAll }: ClassSelectProps) {
  const { t } = useTranslation();
  const { data: classes } = useAllClasses();

  return (
    <View>
      {label ? (
        <Text className="mb-2 text-sm font-medium" style={{ color: COLORS.textSecondary }}>
          {label}
        </Text>
      ) : null}

      <ScrollView horizontal showsHorizontalScrollIndicator={false} className="flex-row">
        {/* خيار كل الفصول */}
        {allowAll && (
          <Pressable
            onPress={() => onChange("")}
            className="mr-2 rounded-full px-4 py-2"
            style={{ backgroundColor: value === "" ? COLORS.primary : "rgba(26,26,110,0.06)" }}
          >
            <Text className="text-sm font-medium" style={{ color: value === "" ? "#fff" : COLORS.primary }}>
              {t("common.allClasses")}
            </Text>
          </Pressable>
        )}

        {classes?.map((cls) => {
          const selected = value === String(cls.classId);
          return (
            <Pressable
              key={cls.classId}
              onPress={() => onChange(String(cls.classId))}
              className="mr-2 rounded-full px-4 py-2"
              style={{ backgroundColor: selected ? COLORS.primary : "rgba(26,26,110,0.06)" }}
            >
              <Text className="text-sm font-medium" style={{ color: selected ? "#fff" : COLORS.primary }}>
                {cls.className}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>

      {error ? <Text className="mt-1 text-xs" style={{ color: COLORS.error }}>{error}</Text> : null}
    </View>
  );
}