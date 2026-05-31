import React from "react";
import { View, Text, ActivityIndicator } from "react-native";
import { COLORS } from "../../constants/colors";

interface EmptyStateProps {
  icon: React.ReactNode;
  title: string;
  description?: string;
}

export function EmptyState({ icon, title, description }: EmptyStateProps) {
  return (
    <View className="items-center py-16">
      <View
        className="mb-4 h-16 w-16 items-center justify-center rounded-full"
        style={{ backgroundColor: "rgba(26,26,110,0.08)" }}
      >
        {icon}
      </View>
      <Text className="text-lg font-bold" style={{ color: COLORS.primary }}>
        {title}
      </Text>
      {description && (
        <Text className="mt-1 text-center text-sm text-gray-500">
          {description}
        </Text>
      )}
    </View>
  );
}

export function Loader() {
  return (
    <View className="flex-1 items-center justify-center py-20">
      <ActivityIndicator size="large" color={COLORS.primary} />
    </View>
  );
}