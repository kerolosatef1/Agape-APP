import React, { useState, useMemo } from "react";
import { View, Text, Pressable, ScrollView } from "react-native";
import { useTranslation } from "react-i18next";
import { Plus, Pencil, Trash2, TrendingUp, Calendar } from "lucide-react-native";
import {
  Screen, PageTitle, Button, SearchInput, Pagination, EmptyState, Loader,
  ConfirmDialog, Card, CardContent,
} from "@/shared/components";
import { COLORS } from "@/shared/constants/colors";
import { useToast } from "@/shared/hooks/useToast";
import { getErrorMessage } from "@/shared/lib/axios/axios.instance";
import { usePermissions } from "@/shared/permissions";
import { useAllClasses } from "@/features/classes/hooks/classes.hooks";
import { useAllReceives, useDeleteReceive } from "../hooks/receive.hooks";
import { ReceiveFormDialog } from "../components/ReceiveFormDialog";
import { IReceive } from "../types/receive.types";

const PAGE_SIZE = 15;

export function ReceiveScreen() {
  const { t } = useTranslation();
  const toast = useToast();
  const { can } = usePermissions();
  const canManage = can("RECEIVE_MANAGE");

  const { data: receives, isLoading } = useAllReceives();
  const { data: classes } = useAllClasses();
  const delM = useDeleteReceive();

  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<IReceive | null>(null);
  const [delTarget, setDelTarget] = useState<IReceive | null>(null);

  const classMap = useMemo(() => {
    const m = new Map<number, string>();
    classes?.forEach((c) => m.set(c.classId, c.className));
    return m;
  }, [classes]);

  const filtered = useMemo(() => {
    if (!receives) return [];
    if (!search.trim()) return receives;
    const term = search.toLowerCase();
    return receives.filter((r) =>
      r.recieveFrom.toLowerCase().includes(term) || r.description.toLowerCase().includes(term));
  }, [receives, search]);

  const total = useMemo(() => filtered.reduce((s, r) => s + r.moneyAmount, 0), [filtered]);
  const totalPages = Math.ceil(filtered.length / PAGE_SIZE);
  const paginated = useMemo(
    () => filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE),
    [filtered, page]
  );

  const handleDelete = async () => {
    if (!delTarget) return;
    try {
      await delM.mutateAsync(delTarget.recieveId);
      toast.success(t("receive.toast.deleteSuccess"));
      setDelTarget(null);
    } catch (e) { toast.error(getErrorMessage(e)); }
  };

  if (isLoading) return <Loader />;

  return (
    <Screen>
      <ScrollView contentContainerClassName="p-5" showsVerticalScrollIndicator={false}>
        <PageTitle
          title={t("receive.title")}
          description={t("receive.desc")}
          count={filtered.length}
          action={
            canManage ? (
              <Button
                label={t("receive.addBtn")}
                size="sm" fullWidth={false}
                icon={<Plus size={16} color="#fff" />}
                onPress={() => { setEditing(null); setFormOpen(true); }}
              />
            ) : undefined
          }
        />

        {/* كرت الإجمالي */}
        <Card className="mt-4">
          <CardContent>
            <View className="flex-row items-center gap-3">
              <View className="h-14 w-14 items-center justify-center rounded-2xl" style={{ backgroundColor: "rgba(22,163,74,0.12)" }}>
                <TrendingUp size={28} color={COLORS.success} />
              </View>
              <View className="flex-1">
                <Text className="text-xs font-bold uppercase" style={{ color: COLORS.success }}>
                  {t("receive.totalReceived")}
                </Text>
                <Text className="text-2xl font-bold" style={{ color: COLORS.success }}>
                  {total.toLocaleString()}<Text className="text-sm"> {t("receive.currency")}</Text>
                </Text>
              </View>
            </View>
          </CardContent>
        </Card>

        <View className="mt-4">
          <SearchInput value={search} onChange={(v) => { setSearch(v); setPage(1); }} placeholder={t("receive.searchPlaceholder")} />
        </View>

        <View className="mt-4">
          {paginated.length === 0 ? (
            <EmptyState icon={<TrendingUp size={28} color={COLORS.success} />} title={search ? t("common.noResults") : t("receive.empty")} />
          ) : (
            paginated.map((item) => (
              <Card key={item.recieveId} className="mb-3">
                <CardContent>
                  <View className="flex-row items-start justify-between">
                    <View className="flex-1">
                      <Text className="text-base font-bold" style={{ color: COLORS.primary }}>{item.recieveFrom}</Text>
                      <Text className="text-xs text-gray-400">{classMap.get(item.classId) || "—"}</Text>
                      {item.description ? <Text className="mt-0.5 text-xs text-gray-500" numberOfLines={2}>{item.description}</Text> : null}
                    </View>
                    <View className="rounded-full px-3 py-1" style={{ backgroundColor: "rgba(22,163,74,0.1)" }}>
                      <Text className="text-sm font-bold" style={{ color: COLORS.success }}>
                        +{item.moneyAmount.toLocaleString()}
                      </Text>
                    </View>
                  </View>
                  <View className="mt-3 flex-row items-center justify-between border-t border-border pt-2">
                    <View className="flex-row items-center gap-1">
                      <Calendar size={11} color={COLORS.textMuted} />
                      <Text className="text-xs text-gray-400">
                        {item.date ? new Date(item.date).toLocaleDateString("ar-EG") : "—"}
                      </Text>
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
                </CardContent>
              </Card>
            ))
          )}
        </View>

        <Pagination currentPage={page} totalPages={totalPages} onPageChange={setPage} />
      </ScrollView>

      {canManage && (
        <ReceiveFormDialog open={formOpen} onClose={() => setFormOpen(false)} editing={editing} />
      )}
      <ConfirmDialog
        open={delTarget !== null} onClose={() => setDelTarget(null)} onConfirm={handleDelete}
        title={t("receive.delete.title")} description={t("receive.delete.desc", { name: delTarget?.recieveFrom ?? "" })}
        confirmLabel={t("common.delete")} cancelLabel={t("common.cancel")}
        loading={delM.isPending} variant="danger"
      />
    </Screen>
  );
}