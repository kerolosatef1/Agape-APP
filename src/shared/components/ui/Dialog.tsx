import React from "react";
import {
  Modal, View, Text, Pressable, KeyboardAvoidingView, Platform,
  TouchableWithoutFeedback, Keyboard, ScrollView,
} from "react-native";
import { X } from "lucide-react-native";
import { COLORS } from "@/shared/constants/colors";

interface DialogProps {
  open: boolean;
  onClose: () => void;
  title: string;
  icon?: React.ReactNode;
  children: React.ReactNode;
}

export function Dialog({ open, onClose, title, icon, children }: DialogProps) {
  return (
    <Modal visible={open} transparent animationType="slide" onRequestClose={onClose}>
      {/* الخلفية المعتمة */}
      <View style={{ flex: 1, justifyContent: "flex-end", backgroundColor: "rgba(0,0,0,0.4)" }}>
        {/* الضغط على الخلفية يقفل */}
        <Pressable style={{ flex: 1 }} onPress={onClose} />

        {/* يرفع المحتوى فوق الكيبورد */}
        <KeyboardAvoidingView
          behavior={Platform.OS === "ios" ? "padding" : undefined}
          keyboardVerticalOffset={0}
        >
          <View
            style={{
              backgroundColor: "#fff",
              borderTopLeftRadius: 24,
              borderTopRightRadius: 24,
              maxHeight: "90%",
            }}
          >
            {/* المقبض */}
            <View className="items-center pt-3 pb-1">
              <View style={{ width: 40, height: 4, borderRadius: 2, backgroundColor: "#d1d5db" }} />
            </View>

            {/* الهيدر */}
            <View className="flex-row items-center justify-between px-5 py-4 border-b border-border">
              <View className="flex-row items-center gap-3">
                {icon && (
                  <View className="h-9 w-9 items-center justify-center rounded-xl" style={{ backgroundColor: COLORS.primary }}>
                    {icon}
                  </View>
                )}
                <Text className="text-lg font-bold" style={{ color: COLORS.primary }}>{title}</Text>
              </View>
              <Pressable onPress={onClose} hitSlop={8} className="h-8 w-8 items-center justify-center">
                <X size={20} color={COLORS.textMuted} />
              </Pressable>
            </View>

            {/* المحتوى — ScrollView عشان لو طويل */}
            <ScrollView
              className="px-5"
              keyboardShouldPersistTaps="handled"
              showsVerticalScrollIndicator={false}
            >
              {children}
            </ScrollView>
          </View>
        </KeyboardAvoidingView>
      </View>
    </Modal>
  );
}