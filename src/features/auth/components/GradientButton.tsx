import React, { useRef } from "react";
import { Animated, Pressable, Text, View, ActivityIndicator } from "react-native";
import { LinearGradient } from "expo-linear-gradient";

interface Props {
  label: string;
  onPress: () => void;
  loading?: boolean;
  disabled?: boolean;
  icon?: React.ReactNode;
  variant?: "gold" | "glass";
}

export function GradientButton({ label, onPress, loading, disabled, icon, variant = "gold" }: Props) {
  const scale = useRef(new Animated.Value(1)).current;

  const pressIn = () => Animated.spring(scale, { toValue: 0.96, useNativeDriver: true, speed: 50 }).start();
  const pressOut = () => Animated.spring(scale, { toValue: 1, useNativeDriver: true, speed: 50 }).start();

  const isGlass = variant === "glass";

  return (
    <Animated.View style={{ transform: [{ scale }] }}>
      <Pressable
        onPress={onPress}
        onPressIn={pressIn}
        onPressOut={pressOut}
        disabled={loading || disabled}
        style={{
          shadowColor: isGlass ? "#000" : "#c4943d",
          shadowOpacity: isGlass ? 0.2 : 0.45,
          shadowRadius: 16,
          shadowOffset: { width: 0, height: 8 },
          elevation: 8,
          borderRadius: 18,
        }}
      >
        {isGlass ? (
          <View
            className="flex-row items-center justify-center gap-2"
            style={{ height: 54, borderRadius: 18, borderWidth: 1, borderColor: "rgba(255,255,255,0.3)", backgroundColor: "rgba(255,255,255,0.06)" }}
          >
            <Text className="text-base font-bold text-white">{label}</Text>
          </View>
        ) : (
          <LinearGradient
            colors={["#e0b558", "#c4943d", "#a87a28"]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={{
              height: 54,
              borderRadius: 18,
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "center",
              gap: 8,
              opacity: loading || disabled ? 0.7 : 1,
            }}
          >
            {loading ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <>
                {icon}
                <Text className="text-base font-bold text-white">{label}</Text>
              </>
            )}
          </LinearGradient>
        )}
      </Pressable>
    </Animated.View>
  );
}