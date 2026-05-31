import React from "react";
import { View, Text, Pressable } from "react-native";
import { ChevronLeft, ChevronRight } from "lucide-react-native";
import { COLORS } from "../../constants/colors";

interface PaginationProps {
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
}

export function Pagination({
  currentPage,
  totalPages,
  onPageChange,
}: PaginationProps) {
  if (totalPages <= 1) return null;

  const canPrev = currentPage > 1;
  const canNext = currentPage < totalPages;

  return (
    <View className="flex-row items-center justify-center gap-3 py-2">
      <Pressable
        disabled={!canPrev}
        onPress={() => onPageChange(currentPage - 1)}
        className="h-10 w-10 items-center justify-center rounded-xl border border-border bg-white active:bg-gray-50"
        style={{ opacity: canPrev ? 1 : 0.4 }}
      >
        {/* في RTL الـ chevron بيتقلب تلقائي */}
        <ChevronRight size={20} color={COLORS.primary} />
      </Pressable>

      <Text className="text-sm font-semibold text-gray-700">
        {currentPage} / {totalPages}
      </Text>

      <Pressable
        disabled={!canNext}
        onPress={() => onPageChange(currentPage + 1)}
        className="h-10 w-10 items-center justify-center rounded-xl border border-border bg-white active:bg-gray-50"
        style={{ opacity: canNext ? 1 : 0.4 }}
      >
        <ChevronLeft size={20} color={COLORS.primary} />
      </Pressable>
    </View>
  );
}