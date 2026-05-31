import React from "react";
import { View, Text } from "react-native";
import { COLORS } from "../../constants/colors";

interface PageTitleProps {
  title: string;
  description?: string;
  count?: number;
  countLabel?: string;
  action?: React.ReactNode;
}

export function PageTitle({
  title,
  description,
  count,
  countLabel,
  action,
}: PageTitleProps) {
  return (
    <View className="flex-row items-start justify-between">
      <View className="flex-1">
        <View className="flex-row items-center gap-2">
          <Text className="text-2xl font-bold" style={{ color: COLORS.primary }}>
            {title}
          </Text>
          {count !== undefined && (
            <View
              className="rounded-full px-2.5 py-0.5"
              style={{ backgroundColor: "rgba(196,148,61,0.12)" }}
            >
              <Text className="text-xs font-bold" style={{ color: COLORS.gold }}>
                {count}
              </Text>
            </View>
          )}
        </View>
        {description && (
          <Text className="mt-1 text-sm text-gray-500">{description}</Text>
        )}
      </View>

      {action && <View className="ms-3">{action}</View>}
    </View>
  );
}