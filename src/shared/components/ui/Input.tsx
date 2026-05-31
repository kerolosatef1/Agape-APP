import React, { useState } from "react";
import { View, Text, TextInput, Pressable, TextInputProps } from "react-native";
import { Eye, EyeOff } from "lucide-react-native";
import { cn } from "../../lib/utils";
import { COLORS } from "../../constants/colors";

interface InputProps extends TextInputProps {
  label?: string;
  error?: string;
  icon?: React.ReactNode;
  isPassword?: boolean;
  containerClassName?: string;
}

export function Input({
  label,
  error,
  icon,
  isPassword,
  containerClassName,
  className,
  ...props
}: InputProps) {
  const [focused, setFocused] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  return (
    <View className={cn("w-full", containerClassName)}>
      {label && (
        <Text className="mb-1.5 text-sm font-medium text-gray-700">{label}</Text>
      )}

      <View
        className={cn(
          "flex-row items-center rounded-xl border bg-white px-3.5",
          focused ? "border-primary" : "border-border",
          error && "border-burgundy"
        )}
      >
        {icon && <View className="me-2">{icon}</View>}

        <TextInput
          className={cn("flex-1 py-3 text-base text-gray-900", className)}
          placeholderTextColor={COLORS.textMuted}
          secureTextEntry={isPassword && !showPassword}
          onFocus={(e) => {
            setFocused(true);
            props.onFocus?.(e);
          }}
          onBlur={(e) => {
            setFocused(false);
            props.onBlur?.(e);
          }}
          {...props}
        />

        {isPassword && (
          <Pressable onPress={() => setShowPassword((p) => !p)} hitSlop={8}>
            {showPassword ? (
              <EyeOff size={20} color={COLORS.textMuted} />
            ) : (
              <Eye size={20} color={COLORS.textMuted} />
            )}
          </Pressable>
        )}
      </View>

      {error && <Text className="mt-1 text-xs text-burgundy">{error}</Text>}
    </View>
  );
}