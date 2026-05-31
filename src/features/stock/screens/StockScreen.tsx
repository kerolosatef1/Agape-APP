import React, { useState, useMemo } from "react";
import { View, Text, Pressable, ScrollView } from "react-native";
import { useTranslation } from "react-i18next";
import { Plus, Pencil, Trash2, Package, AlertTriangle, ArrowUp, ArrowDown } from "lucide-react-native";
import {
  Screen, PageTitle, Button, SearchInput, EmptyState, Loader,
  ConfirmDialog, Card, CardContent,
} from "@/shared/components";
import { COLORS } from "@/shared/constants/colors";
import { useToast } from "@/shared/hooks/useToast";
import { getErrorMessage } from "@/shared/lib/axios/axios.instance";
import { usePermissions } from "@/shared/permissions";
import {
  useAllStocks, useDeleteStock, useIncreaseStock, useDecreaseStock,
} from "../hooks/stock.hooks";
import { StockFormDialog } from "../components/StockFormDialog";
import { AdjustAmountDialog } from "../components/AdjustAmountDialog";
import { IStock } from "../types/stock.types";

export function StockScreen() {
  const { t } = useTranslation();
  const toast = useToast();
  const { can } = usePermissions();
  const canManage = can("STOCK_MANAGE");

  const { data: stocks, isLoading } = useAllStocks();
  const delM = useDeleteStock();
  const incM = useIncreaseStock();
  const decM = useDecreaseStock();

  const [search, setSearch] = useState("");
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<IStock | null>(null);
  const [delTarget, setDelTarget] = useState<IStock | null>(null);
  const [adjust, setAdjust] = useState<{ item: IStock; type: "increase" | "decrease" } | null>(null);

  const filtered = useMemo(() => {
    if (!stocks) return [];
    if (!search.trim()) return stocks;
    return stocks.filter((s) => s.itemName.toLowerCase().includes(search.toLowerCase()));
  }, [stocks, search]);

  const handleDelete = async () => {
    if (!delTarget) return;
    try {
      await delM.mutateAsync(delTarget.stockId);
      toast.success(t("stock.toast.deleteSuccess"));
      setDelTarget(null);
    } catch (e) { toast.error(getErrorMessage(e)); }
  };

  const handleAdjust = async (amount: number) => {
    if (!adjust) return;
    try {
      if (adjust.type === "increase") {
        await incM.mutateAsync({ id: adjust.item.stockId, amount });
        toast.success(t("stock.toast.increased"));
      } else {
        await decM.mutateAsync({ id: adjust.item.stockId, amount });
        toast.success(t("stock.toast.decreased"));
      }
      setAdjust(null);
    } catch (e) { toast.error(getErrorMessage(e)); }
  };

  if (isLoading) return <Loader />;

  return (
    <Screen>
      <ScrollView contentContainerClassName="p-5" showsVerticalScrollIndicator={false}>
        <PageTitle
          title={t("stock.title")}
          description={t("stock.desc")}
          count={filtered.length}
          action={
            canManage ? (
              <Button
                label={t("stock.addBtn")}
                size="sm" fullWidth={false}
                icon={<Plus size={16} color="#fff" />}
                onPress={() => { setEditing(null); setFormOpen(true); }}
              />
            ) : undefined
          }
        />

        <View className="mt-4">
          <SearchInput value={search} onChange={setSearch} placeholder={t("stock.searchPlaceholder")} />
        </View>

        <View className="mt-4">
          {filtered.length === 0 ? (
            <EmptyState icon={<Package size={28} color={COLORS.primary} />} title={search ? t("common.noResults") : t("stock.empty")} />
          ) : (
            filtered.map((item) => {
              const isOut = item.availableAmount === 0;
              const isLow = item.availableAmount > 0 && item.availableAmount <= 5;
              return (
                <Card key={item.stockId} className="mb-3">
                  <CardContent>
                    <View className="flex-row items-center justify-between">
                      <View className="flex-row items-center gap-3 flex-1">
                        <View className="h-11 w-11 items-center justify-center rounded-xl" style={{ backgroundColor: "rgba(26,26,110,0.08)" }}>
                          <Package size={22} color={COLORS.primary} />
                        </View>
                        <View className="flex-1">
                          <Text className="text-base font-bold" style={{ color: COLORS.primary }}>{item.itemName}</Text>
                          <Text className="text-sm font-bold" style={{ color: COLORS.gold }}>
                            {item.price.toLocaleString()} {t("stock.currency")}
                          </Text>
                        </View>
                      </View>
                      {canManage && (
                        <View className="flex-row gap-1">
                          <Pressable onPress={() => { setEditing(item); setFormOpen(true); }} hitSlop={6} className="h-8 w-8 items-center justify-center rounded-lg active:bg-gray-100">
                            <Pencil size={14} color={COLORS.textSecondary} />
                          </Pressable>
                          <Pressable onPress={() => setDelTarget(item)} hitSlop={6} className="h-8 w-8 items-center justify-center rounded-lg active:bg-gray-100">
                            <Trash2 size={14} color={COLORS.burgundy} />
                          </Pressable>
                        </View>
                      )}
                    </View>

                    {/* الكمية + أزرار التعديل */}
                    <View className="mt-3 flex-row items-center justify-between border-t border-border pt-2">
                      <View
                        className="flex-row items-center gap-1 rounded-full px-2.5 py-1"
                        style={{ backgroundColor: isOut ? "rgba(220,38,38,0.1)" : isLow ? "rgba(196,148,61,0.12)" : "rgba(22,163,74,0.1)" }}
                      >
                        {(isOut || isLow) && <AlertTriangle size={11} color={isOut ? COLORS.error : COLORS.gold} />}
                        <Text className="text-xs font-bold" style={{ color: isOut ? COLORS.error : isLow ? COLORS.gold : COLORS.success }}>
                          {isOut ? t("stock.outOfStock") : `${item.availableAmount} ${t("stock.unit")}`}
                        </Text>
                      </View>

                      {canManage && (
                        <View className="flex-row gap-2">
                          <Pressable
                            onPress={() => setAdjust({ item, type: "increase" })}
                            className="h-8 w-8 items-center justify-center rounded-lg border"
                            style={{ borderColor: "rgba(22,163,74,0.4)" }}
                          >
                            <ArrowUp size={14} color={COLORS.success} />
                          </Pressable>
                          <Pressable
                            onPress={() => setAdjust({ item, type: "decrease" })}
                            className="h-8 w-8 items-center justify-center rounded-lg border"
                            style={{ borderColor: "rgba(220,38,38,0.4)" }}
                          >
                            <ArrowDown size={14} color={COLORS.error} />
                          </Pressable>
                        </View>
                      )}
                    </View>
                  </CardContent>
                </Card>
              );
            })
          )}
        </View>
      </ScrollView>

      {canManage && (
        <>
          <StockFormDialog open={formOpen} onClose={() => setFormOpen(false)} editing={editing} />
          <AdjustAmountDialog
            open={adjust !== null}
            onClose={() => setAdjust(null)}
            onConfirm={handleAdjust}
            type={adjust?.type ?? "increase"}
            itemName={adjust?.item.itemName}
            loading={incM.isPending || decM.isPending}
          />
        </>
      )}
      <ConfirmDialog
        open={delTarget !== null} onClose={() => setDelTarget(null)} onConfirm={handleDelete}
        title={t("stock.delete.title")} description={t("stock.delete.desc", { name: delTarget?.itemName ?? "" })}
        confirmLabel={t("common.delete")} cancelLabel={t("common.cancel")}
        loading={delM.isPending} variant="danger"
      />
    </Screen>
  );
}