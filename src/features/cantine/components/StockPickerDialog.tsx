import React, { useState, useMemo } from "react";
import { View, Text, Pressable, ScrollView } from "react-native";
import { useTranslation } from "react-i18next";
import { Package, Check } from "lucide-react-native";
import { Dialog, SearchInput } from "@/shared/components";
import { COLORS } from "@/shared/constants/colors";
import { useAllStocks } from "@/features/stock/hooks/stock.hooks";
import { IStock } from "@/features/stock/types/stock.types";

interface Props {
  open: boolean;
  onClose: () => void;
  selectedStockId: number | null;
  onSelect: (stock: IStock) => void;
}

export function StockPickerDialog({ open, onClose, selectedStockId, onSelect }: Props) {
  const { t } = useTranslation();
  const { data: stocks } = useAllStocks();
  const [search, setSearch] = useState("");

  const filtered = useMemo(() => {
    if (!stocks) return [];
    if (!search.trim()) return stocks;
    return stocks.filter((s) => s.itemName.toLowerCase().includes(search.toLowerCase()));
  }, [stocks, search]);

  return (
    <Dialog open={open} onClose={onClose} title={t("cantine.picker.title")} icon={<Package size={18} color="#fff" />}>
      <View className="gap-3 pb-4" style={{ maxHeight: 420 }}>
        <SearchInput value={search} onChange={setSearch} placeholder={t("cantine.picker.searchPlaceholder")} />
        <ScrollView showsVerticalScrollIndicator={false}>
          {filtered.length === 0 ? (
            <Text className="py-8 text-center text-gray-400">{t("cantine.picker.empty")}</Text>
          ) : (
            filtered.map((stock) => {
              const isSelected = stock.stockId === selectedStockId;
              const isOut = stock.availableAmount === 0;
              return (
                <Pressable
                  key={stock.stockId}
                  onPress={() => { if (!isOut) { onSelect(stock); onClose(); } }}
                  disabled={isOut}
                  className="mb-2 flex-row items-center justify-between rounded-xl border p-3"
                  style={{
                    borderColor: isSelected ? COLORS.primary : COLORS.border,
                    backgroundColor: isSelected ? "rgba(26,26,110,0.04)" : "#fff",
                    opacity: isOut ? 0.5 : 1,
                  }}
                >
                  <View className="flex-row items-center gap-3 flex-1">
                    <View className="h-10 w-10 items-center justify-center rounded-lg" style={{ backgroundColor: "rgba(26,26,110,0.08)" }}>
                      <Package size={18} color={COLORS.primary} />
                    </View>
                    <View className="flex-1">
                      <Text className="font-semibold" style={{ color: COLORS.text }}>{stock.itemName}</Text>
                      <Text className="text-xs text-gray-500">
                        {stock.price.toLocaleString()} {t("cantine.currency")} · {t("cantine.picker.qty")}: {stock.availableAmount}
                      </Text>
                      {isOut && <Text className="text-[10px] font-medium" style={{ color: COLORS.error }}>{t("cantine.picker.outOfStock")}</Text>}
                    </View>
                  </View>
                  {isSelected && (
                    <View className="h-6 w-6 items-center justify-center rounded-full" style={{ backgroundColor: COLORS.primary }}>
                      <Check size={14} color="#fff" />
                    </View>
                  )}
                </Pressable>
              );
            })
          )}
        </ScrollView>
      </View>
    </Dialog>
  );
}