import React from "react";
import { View, Text } from "react-native";
import QRCode from "react-native-qrcode-svg";

interface OrgQrCodeProps {
  organizationId: string;
}

export function OrgQrCode({ organizationId }: OrgQrCodeProps) {
  return (
    <View
      style={{
        backgroundColor: "#fff",
        borderRadius: 16,
        padding: 24,
        alignItems: "center",
        shadowColor: "#000",
        shadowOpacity: 0.06,
        shadowRadius: 10,
        shadowOffset: { width: 0, height: 3 },
        elevation: 2,
      }}
    >
      <Text
        style={{
          fontSize: 15,
          fontWeight: "600",
          color: "#333",
          marginBottom: 16,
        }}
      >
        Organization QR Code
      </Text>

      {/* QR contains ONLY the org ID string — not a URL */}
      <QRCode
        value={organizationId}
        size={200}
        color="#1a1a1a"
        backgroundColor="#fff"
      />

      <Text
        style={{
          fontSize: 12,
          color: "#999",
          marginTop: 14,
          textAlign: "center",
        }}
      >
        Scan this code to register as a member
      </Text>
    </View>
  );
}
