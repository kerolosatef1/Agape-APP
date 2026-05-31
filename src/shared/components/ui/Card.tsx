import React from "react";
import { View, ViewProps } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { cn } from "../../lib/utils";
import { COLORS } from "../../constants/colors";

interface CardProps extends ViewProps {
  children: React.ReactNode;
  className?: string;
}

export function Card({ children, className, ...props }: CardProps) {
  return (
    <View
      className={cn(
        "overflow-hidden rounded-2xl bg-white",
        className
      )}
      style={{
        shadowColor: "#000",
        shadowOpacity: 0.06,
        shadowRadius: 10,
        shadowOffset: { width: 0, height: 3 },
        elevation: 2,
      }}
      {...props}
    >
      {children}
    </View>
  );
}

// Card header مع gradient زي الويب
export function CardHeader({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <LinearGradient
      colors={COLORS.gradientCardHeader}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      className={cn("p-5", className)}
    >
      {children}
    </LinearGradient>
  );
}

export function CardContent({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return <View className={cn("p-5", className)}>{children}</View>;
}