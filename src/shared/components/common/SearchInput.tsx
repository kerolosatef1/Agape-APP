import React from "react";
import { View, TextInput, Pressable } from "react-native";
import { Search, X } from "lucide-react-native";
import { cn } from "../../lib/utils";
import { COLORS } from "../../constants/colors";

interface SearchInputProps {
  value: string;
  onChange: (text: string) => void;
  placeholder?: string;
  className?: string;
}

export function SearchInput({
  value,
  onChange,
  placeholder = "بحث...",
  className,
}: SearchInputProps) {
  return (
    <View
      className={cn(
        "flex-row items-center rounded-xl border border-border bg-white px-3.5",
        className
      )}
    >
      <Search size={18} color={COLORS.textMuted} />
      <TextInput
        className="flex-1 px-2 py-3 text-base text-gray-900"
        placeholder={placeholder}
        placeholderTextColor={COLORS.textMuted}
        value={value}
        onChangeText={onChange}
      />
      {value.length > 0 && (
        <Pressable onPress={() => onChange("")} hitSlop={8}>
          <X size={18} color={COLORS.textMuted} />
        </Pressable>
      )}
    </View>
  );
}