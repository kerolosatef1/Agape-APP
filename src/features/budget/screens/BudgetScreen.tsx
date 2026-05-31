import React, { useState, useMemo } from "react";
import { View, Text, Pressable, ScrollView } from "react-native";
import { useTranslation } from "react-i18next";
import {
  Plus, Pencil, Trash2, TrendingUp, TrendingDown, User, Calendar,
} from "lucide-react-native";
import {
  Screen, PageTitle, Button, SearchInput, EmptyState, Loader,
  ConfirmDialog, Card, CardContent,
} from "@/shared/components";
import { COLORS } from "@/shared/constants/colors";
import { useToast } from "@/shared/hooks/useToast";
import { getErrorMessage } from "@/shared/lib/axios/axios.instance";
import { usePermissions } from "@/shared/permissions";
import { useAllClasses } from "@/features/classes/hooks/classes.hooks";
import {
  useAllBudgets, useDeleteBudget, useAllWithdraws, useDeleteWithdraw,
} from "../hooks/budget.hooks";
import { BudgetFormDialog } from "../components/BudgetFormDialog";
import { WithdrawFormDialog } from "../components/WithdrawFormDialog";
import { IBudgetAdd, IBudgetWithdraw } from "../types/budget.types";

type Tab = "income" | "expense";

export function BudgetScreen() {
  const { t } = useTranslation();
  const toast = useToast();
  const { can } = usePermissions();
  const canManageIncome = can("BUDGET_ADD_MANAGE");
  const canManageExpense = can("BUDGET_WITHDRAW_MANAGE");

  const [tab, setTab] = useState<Tab>("income");
  const [search, setSearch] = useState("");

  const { data: budgets, isLoading: bLoad } = useAllBudgets();
  const { data: withdraws, isLoading: wLoad } = useAllWithdraws();
  const { data: classes } = useAllClasses();
  const deleteBudget = useDeleteBudget();
  const deleteWithdraw = useDeleteWithdraw();

  const [incomeForm, setIncomeForm] = useState(false);
  const [expenseForm, setExpenseForm] = useState(false);
  const [editIncome, setEditIncome] = useState<IBudgetAdd | null>(null);
  const [editExpense, setEditExpense] = useState<IBudgetWithdraw | null>(null);
  const [delIncome, setDelIncome] = useState<IBudgetAdd | null>(null);
  const [delExpense, setDelExpense] = useState<IBudgetWithdraw | null>(null);

  const classMap = useMemo(() => {
    const m = new Map<number, string>();
    classes?.forEach((c) => m.set(c.classId, c.className));
    return m;
  }, [classes]);

  const filteredIncome = useMemo(() => {
    if (!budgets) return [];
    if (!search.trim()) return budgets;
    const term = search.toLowerCase();
    return budgets.filter((b) =>
      b.volunteerName.toLowerCase().includes(term) || b.description.toLowerCase().includes(term));
  }, [budgets, search]);

  const filteredExpense = useMemo(() => {
    if (!withdraws) return [];
    if (!search.trim()) return withdraws;
    const term = search.toLowerCase();
    return withdraws.filter((b) =>
      b.volunteerName.toLowerCase().includes(term) || b.description.toLowerCase().includes(term));
  }, [withdraws, search]);

  const totalIncome = filteredIncome.reduce((s, b) => s + b.moneyAdd, 0);
  const totalExpense = filteredExpense.reduce((s, b) => s + b.withdraw, 0);

  const handleDeleteIncome = async () => {
    if (!delIncome) return;
    try {
      await deleteBudget.mutateAsync(delIncome.budgetAddId);
      toast.success(t("budget.toast.deleteSuccess"));
      setDelIncome(null);
    } catch (e) { toast.error(getErrorMessage(e)); }
  };

  const handleDeleteExpense = async () => {
    if (!delExpense) return;
    try {
      await deleteWithdraw.mutateAsync(delExpense.budgetWithdrawId);
      toast.success(t("budget.toast.deleteSuccess"));
      setDelExpense(null);
    } catch (e) { toast.error(getErrorMessage(e)); }
  };

  const isLoading = tab === "income" ? bLoad : wLoad;
  const canManage = tab === "income" ? canManageIncome : canManageExpense;

  return (
    <Screen>
      <View className="p-5 pb-0">
        <PageTitle
          title={t("budget.title")}
          description={t("budget.desc")}
          action={
            canManage ? (
              <Button
                label={t("budget.addBtn")}
                size="sm" fullWidth={false}
                icon={<Plus size={16} color="#fff" />}
                onPress={() => tab === "income" ? (setEditIncome(null), setIncomeForm(true)) : (setEditExpense(null), setExpenseForm(true))}
              />
            ) : undefined
          }
        />

        {/* كرت الإجمالي */}
        <Card className="mt-4">
          <CardContent>
            <View className="flex-row items-center gap-3">
              <View
                className="h-14 w-14 items-center justify-center rounded-2xl"
                style={{ backgroundColor: tab === "income" ? "rgba(22,163,74,0.12)" : "rgba(220,38,38,0.1)" }}
              >
                {tab === "income"
                  ? <TrendingUp size={28} color={COLORS.success} />
                  : <TrendingDown size={28} color={COLORS.error} />}
              </View>
              <View className="flex-1">
                <Text className="text-xs font-bold uppercase" style={{ color: tab === "income" ? COLORS.success : COLORS.error }}>
                  {tab === "income" ? t("budget.totalIncome") : t("budget.totalExpense")}
                </Text>
                <Text className="text-2xl font-bold" style={{ color: tab === "income" ? COLORS.success : COLORS.error }}>
                  {(tab === "income" ? totalIncome : totalExpense).toLocaleString()}
                  <Text className="text-sm"> {t("budget.currency")}</Text>
                </Text>
              </View>
              <View className="rounded-full bg-gray-100 px-3 py-1">
                <Text className="text-xs font-bold text-gray-600">
                  {(tab === "income" ? filteredIncome : filteredExpense).length} {t("budget.entries")}
                </Text>
              </View>
            </View>
          </CardContent>
        </Card>

        {/* تبويبات */}
        <View className="mt-4 flex-row gap-2">
          <Button
            label={t("budget.tabIncome")}
            size="sm"
            variant={tab === "income" ? "primary" : "outline"}
            onPress={() => setTab("income")}
            className="flex-1"
          />
          <Button
            label={t("budget.tabExpense")}
            size="sm"
            variant={tab === "expense" ? "danger" : "outline"}
            onPress={() => setTab("expense")}
            className="flex-1"
          />
        </View>

        <View className="mt-4">
          <SearchInput value={search} onChange={setSearch} placeholder={t("budget.searchPlaceholder")} />
        </View>
      </View>

      <ScrollView contentContainerClassName="p-5 pt-3" showsVerticalScrollIndicator={false}>
        {isLoading ? (
          <Loader />
        ) : tab === "income" ? (
          filteredIncome.length === 0 ? (
            <EmptyState icon={<TrendingUp size={28} color={COLORS.success} />} title={search ? t("common.noResults") : t("budget.empty")} />
          ) : (
            filteredIncome.map((b) => (
              <Card key={b.budgetAddId} className="mb-3">
                <CardContent>
                  <View className="flex-row items-start justify-between">
                    <View className="flex-1">
                      <Text className="text-base font-bold" style={{ color: COLORS.primary }}>{b.volunteerName}</Text>
                      {b.description ? <Text className="mt-0.5 text-xs text-gray-500" numberOfLines={2}>{b.description}</Text> : null}
                    </View>
                    <View className="rounded-full px-3 py-1" style={{ backgroundColor: "rgba(22,163,74,0.1)" }}>
                      <Text className="text-sm font-bold" style={{ color: COLORS.success }}>
                        +{b.moneyAdd.toLocaleString()}
                      </Text>
                    </View>
                  </View>
                  <View className="mt-3 flex-row items-center justify-between border-t border-border pt-2">
                    <View className="flex-row items-center gap-3">
                      <View className="flex-row items-center gap-1">
                        <User size={11} color={COLORS.textMuted} />
                        <Text className="text-xs text-gray-400">{b.adminName}</Text>
                      </View>
                      <View className="flex-row items-center gap-1">
                        <Calendar size={11} color={COLORS.textMuted} />
                        <Text className="text-xs text-gray-400">{b.date ? new Date(b.date).toLocaleDateString("ar-EG") : "—"}</Text>
                      </View>
                    </View>
                    {canManageIncome && (
                      <View className="flex-row gap-1">
                        <Pressable onPress={() => { setEditIncome(b); setIncomeForm(true); }} hitSlop={6} className="h-8 w-8 items-center justify-center rounded-lg active:bg-gray-100">
                          <Pencil size={14} color={COLORS.textSecondary} />
                        </Pressable>
                        <Pressable onPress={() => setDelIncome(b)} hitSlop={6} className="h-8 w-8 items-center justify-center rounded-lg active:bg-gray-100">
                          <Trash2 size={14} color={COLORS.burgundy} />
                        </Pressable>
                      </View>
                    )}
                  </View>
                </CardContent>
              </Card>
            ))
          )
        ) : filteredExpense.length === 0 ? (
          <EmptyState icon={<TrendingDown size={28} color={COLORS.error} />} title={search ? t("common.noResults") : t("budget.empty")} />
        ) : (
          filteredExpense.map((b) => (
            <Card key={b.budgetWithdrawId} className="mb-3">
              <CardContent>
                <View className="flex-row items-start justify-between">
                  <View className="flex-1">
                    <Text className="text-base font-bold" style={{ color: COLORS.primary }}>{b.volunteerName}</Text>
                    <Text className="text-xs text-gray-400">{classMap.get(b.classId) || "—"}</Text>
                    {b.description ? <Text className="mt-0.5 text-xs text-gray-500" numberOfLines={2}>{b.description}</Text> : null}
                  </View>
                  <View className="rounded-full px-3 py-1" style={{ backgroundColor: "rgba(220,38,38,0.1)" }}>
                    <Text className="text-sm font-bold" style={{ color: COLORS.error }}>
                      -{b.withdraw.toLocaleString()}
                    </Text>
                  </View>
                </View>
                <View className="mt-3 flex-row items-center justify-between border-t border-border pt-2">
                  <View className="flex-row items-center gap-3">
                    <View className="flex-row items-center gap-1">
                      <User size={11} color={COLORS.textMuted} />
                      <Text className="text-xs text-gray-400">{b.adminName}</Text>
                    </View>
                    <View className="flex-row items-center gap-1">
                      <Calendar size={11} color={COLORS.textMuted} />
                      <Text className="text-xs text-gray-400">{b.date ? new Date(b.date).toLocaleDateString("ar-EG") : "—"}</Text>
                    </View>
                  </View>
                  {canManageExpense && (
                    <View className="flex-row gap-1">
                      <Pressable onPress={() => { setEditExpense(b); setExpenseForm(true); }} hitSlop={6} className="h-8 w-8 items-center justify-center rounded-lg active:bg-gray-100">
                        <Pencil size={14} color={COLORS.textSecondary} />
                      </Pressable>
                      <Pressable onPress={() => setDelExpense(b)} hitSlop={6} className="h-8 w-8 items-center justify-center rounded-lg active:bg-gray-100">
                        <Trash2 size={14} color={COLORS.burgundy} />
                      </Pressable>
                    </View>
                  )}
                </View>
              </CardContent>
            </Card>
          ))
        )}
      </ScrollView>

      {/* Dialogs */}
      {canManageIncome && (
        <BudgetFormDialog open={incomeForm} onClose={() => setIncomeForm(false)} editing={editIncome} />
      )}
      {canManageExpense && (
        <WithdrawFormDialog open={expenseForm} onClose={() => setExpenseForm(false)} editing={editExpense} />
      )}
      <ConfirmDialog
        open={delIncome !== null} onClose={() => setDelIncome(null)} onConfirm={handleDeleteIncome}
        title={t("budget.delete.title")} description={t("budget.delete.desc", { name: delIncome?.volunteerName ?? "" })}
        confirmLabel={t("budget.delete.confirm")} cancelLabel={t("budget.delete.cancel")}
        loading={deleteBudget.isPending} variant="danger"
      />
      <ConfirmDialog
        open={delExpense !== null} onClose={() => setDelExpense(null)} onConfirm={handleDeleteExpense}
        title={t("budget.delete.title")} description={t("budget.delete.desc", { name: delExpense?.volunteerName ?? "" })}
        confirmLabel={t("budget.delete.confirm")} cancelLabel={t("budget.delete.cancel")}
        loading={deleteWithdraw.isPending} variant="danger"
      />
    </Screen>
  );
}