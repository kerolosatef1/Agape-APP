import React, { useState } from "react";
import { View, Text, TextInput, Pressable, TextInputProps } from "react-native";
import { Control, Controller, FieldValues, Path } from "react-hook-form";
import { Eye, EyeOff } from "lucide-react-native";

interface AuthInputProps<T extends FieldValues> extends Pick<TextInputProps, "keyboardType" | "autoCapitalize"> {
  control: Control<T>;
  name: Path<T>;
  label: string;
  placeholder?: string;
  icon?: React.ReactNode;
  isPassword?: boolean;
}

export function AuthInput<T extends FieldValues>({
  control, name, label, placeholder, icon, isPassword, keyboardType, autoCapitalize,
}: AuthInputProps<T>) {
  const [hidden, setHidden] = useState(isPassword);

  return (
    <Controller
      control={control}
      name={name}
      render={({ field: { value, onChange, onBlur }, fieldState: { error } }) => (
        <View>
          <Text
            className="mb-2 text-xs font-bold uppercase"
            style={{ color: "rgba(255,255,255,0.7)", letterSpacing: 1.5 }}
          >
            {label}
          </Text>
          <View
            className="flex-row items-center rounded-2xl px-4"
            style={{
              backgroundColor: "rgba(255,255,255,0.08)",
              borderWidth: 1,
              borderColor: error ? "rgba(248,113,113,0.7)" : "rgba(255,255,255,0.18)",
              height: 54,
            }}
          >
            {icon ? <View className="mr-3">{icon}</View> : null}
            <TextInput
              value={value ?? ""}
              onChangeText={onChange}
              onBlur={onBlur}
              placeholder={placeholder}
              placeholderTextColor="rgba(255,255,255,0.35)"
              secureTextEntry={hidden}
              keyboardType={keyboardType}
              autoCapitalize={autoCapitalize ?? "none"}
              className="flex-1 text-base"
              style={{ color: "#fff" }}
            />
            {isPassword && (
              <Pressable onPress={() => setHidden((h) => !h)} hitSlop={8} className="ml-2">
                {hidden ? <EyeOff size={20} color="rgba(255,255,255,0.5)" /> : <Eye size={20} color="rgba(255,255,255,0.5)" />}
              </Pressable>
            )}
          </View>
          {error ? (
            <Text className="mt-1.5 text-xs" style={{ color: "#fca5a5" }}>{error.message}</Text>
          ) : null}
        </View>
      )}
    />
  );
}