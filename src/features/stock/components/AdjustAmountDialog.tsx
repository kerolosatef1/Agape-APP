import React, { useState, useEffect } from "react";
import { View, Text } from "react-native";
import { useTranslation } from "react-i18next";
import { ArrowUp, ArrowDown } from "lucide-react-native";
import { Dialog, Input, Button } from "@/shared/components";
import { COLORS } from "@/shared/constants/colors";

interface Props {
  open: boolean;
  onClose: () => void;
  onConfirm: (amount: number) => void;
  type: "increase" | "decrease";
  itemName?: string;
  loading?: boolean;
}

export function AdjustAmountDialog({ open, onClose, onConfirm, type, itemName, loading }: Props) {
  const { t } = useTranslation();
  const [amount, setAmount] = useState("");

  useEffect(() => {
    if (open) setAmount("");
  }, [open]);

  const isInc = type === "increase";
  const num = Number(amount.replace(/[^0-9]/g, ""));

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title={isInc ? t("stock.adjust.increaseTitle") : t("stock.adjust.decreaseTitle")}
      icon={isInc ? <ArrowUp size={18} color="#fff" /> : <ArrowDown size={18} color="#fff" />}
    >
      <View className="gap-4 pb-4">
        {itemName ? (
          <Text className="text-sm text-gray-500">{itemName}</Text>
        ) : null}
        <Input
          label={t("stock.adjust.amount")}
          placeholder="0"
          keyboardType="numeric"
          value={amount}
          onChangeText={(text) => setAmount(text.replace(/[^0-9]/g, ""))}
        />
        <Button
          label={isInc ? t("stock.adjust.increaseBtn") : t("stock.adjust.decreaseBtn")}
          onPress={() => num > 0 && onConfirm(num)}
          disabled={num <= 0}
          loading={loading}
          variant={isInc ? "primary" : "danger"}
          size="lg"
          className="mt-2"
        />
      </View>
    </Dialog>
  );
}