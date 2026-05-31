import React from "react";
import {
  Pressable,
  Text,
  ActivityIndicator,
  View,
  PressableProps,
} from "react-native";
import { cn } from "../../lib/utils";

type Variant = "primary" | "gold" | "outline" | "ghost" | "danger";
type Size = "sm" | "md" | "lg";

interface ButtonProps extends Omit<PressableProps, "children"> {
  label?: string;
  variant?: Variant;
  size?: Size;
  loading?: boolean;
  icon?: React.ReactNode;
  iconPosition?: "left" | "right";
  fullWidth?: boolean;
  children?: React.ReactNode;
}

const variantStyles: Record<Variant, { container: string; text: string }> = {
  primary: { container: "bg-primary active:bg-primary-dark", text: "text-white" },
  gold: { container: "bg-gold active:bg-gold-dark", text: "text-white" },
  outline: { container: "bg-transparent border border-primary active:bg-primary/5", text: "text-primary" },
  ghost: { container: "bg-transparent active:bg-gray-100", text: "text-primary" },
  danger: { container: "bg-burgundy active:bg-burgundy-light", text: "text-white" },
};

const sizeStyles: Record<Size, { container: string; text: string }> = {
  sm: { container: "h-9 px-3", text: "text-sm" },
  md: { container: "h-12 px-5", text: "text-base" },
  lg: { container: "h-14 px-6", text: "text-lg" },
};

export function Button({
  label,
  variant = "primary",
  size = "md",
  loading = false,
  disabled,
  icon,
  iconPosition = "left",
  fullWidth = true,
  children,
  className,
  ...props
}: ButtonProps & { className?: string }) {
  const v = variantStyles[variant];
  const s = sizeStyles[size];
  const isDisabled = disabled || loading;

  return (
    <Pressable
      disabled={isDisabled}
      className={cn(
        "flex-row items-center justify-center gap-2 rounded-xl",
        v.container,
        s.container,
        fullWidth && "w-full",
        isDisabled && "opacity-50",
        className
      )}
      {...props}
    >
      {loading ? (
        <ActivityIndicator
          color={variant === "outline" || variant === "ghost" ? "#1a1a6e" : "#fff"}
        />
      ) : (
        <>
          {icon && iconPosition === "left" && <View>{icon}</View>}
          {(label || children) && (
            <Text className={cn("font-semibold", v.text, s.text)}>
              {label ?? children}
            </Text>
          )}
          {icon && iconPosition === "right" && <View>{icon}</View>}
        </>
      )}
    </Pressable>
  );
}