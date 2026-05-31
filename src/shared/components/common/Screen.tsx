import React from "react";
import { View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { cn } from "@/shared/lib/utils";

interface ScreenProps {
  children: React.ReactNode;
  className?: string;
  /** هل نطبّق المسافة العلوية (للـ status bar)؟ افتراضي: نعم */
  edgeTop?: boolean;
}

// wrapper بيحترم الـ safe area (الـ notch / status bar)
export function Screen({ children, className, edgeTop = true }: ScreenProps) {
  const insets = useSafeAreaInsets();

  return (
    <View
      className={cn("flex-1 bg-background", className)}
      style={{
        paddingTop: edgeTop ? insets.top : 0,
        // الـ bottom سايبينه للـ tab bar بيتولّى أمره
      }}
    >
      {children}
    </View>
  );
}