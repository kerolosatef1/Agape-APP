import React from "react";
import { View, Text } from "react-native";
import { Ionicons } from "@expo/vector-icons";

// TODO: Replace with API call when endpoint is ready
const MOCK_VERSE = {
  text: "The Lord is my shepherd; I shall not want.",
  reference: "Psalm 23:1",
};

export function DailyVerse() {
  return (
    <View
      style={{
        backgroundColor: "#fff",
        borderRadius: 16,
        padding: 20,
        shadowColor: "#000",
        shadowOpacity: 0.08,
        shadowRadius: 12,
        shadowOffset: { width: 0, height: 4 },
        elevation: 3,
      }}
    >
      <View style={{ flexDirection: "row", alignItems: "center", marginBottom: 12 }}>
        <Ionicons name="book-outline" size={18} color="#C28A2E" />
        <Text style={{ fontSize: 13, fontWeight: "600", color: "#C28A2E", marginLeft: 6 }}>
          Verse of the Day
        </Text>
      </View>
      <Text
        style={{
          fontSize: 16,
          color: "#333",
          lineHeight: 24,
          fontStyle: "italic",
        }}
      >
        "{MOCK_VERSE.text}"
      </Text>
      <Text
        style={{
          fontSize: 13,
          color: "#888",
          marginTop: 8,
          textAlign: "right",
          fontWeight: "500",
        }}
      >
        — {MOCK_VERSE.reference}
      </Text>
    </View>
  );
}
