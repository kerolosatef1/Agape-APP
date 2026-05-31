import React, { useState, useMemo } from "react";
import { View, Text, Pressable, ScrollView } from "react-native";
import { useTranslation } from "react-i18next";
import { Plus, Pencil, Trash2, RotateCcw, ShoppingBag, TrendingUp, Receipt, DollarSign } from "lucide-react-native";
import {
  Screen, PageTitle, Button, SearchInput, Pagination, EmptyState, Loader,
  ConfirmDialog, Card, CardContent, ClassSelect,
} from "@/shared/components";
import { COLORS } from "@/shared/constants/colors";
import { useToast } from "@/shared/hooks/useToast";
import { getErrorMessage } from "@/shared/lib/axios/axios.instance";
import { usePermissions } from "@/shared/permissions";
import { useAllClasses } from "@/features/classes/hooks/classes.hooks";
import { useAllCantines, useDeleteCantine } from "../hooks/cantine.hooks";
import { CantineFormDialog } from "../components/CantineFormDialog";
import { ReturnCantineDialog } from "../components/ReturnCantineDialog";
import { ICantine } from "../types/cantine.types";

const PAGE_SIZE = 15;

export function CantineScreen() {
  const { t } = useTranslation();
  const toast = useToast();
  const { can } = usePermissions();
  const canManage = can("CANTINE_MANAGE");

  const { data: cantines, isLoading } = useAllCantines();
  const { data: classes } = useAllClasses();
  const delM = useDeleteCantine();

  const [search, setSearch] = useState("");
  const [classFilter, setClassFilter] = useState("");
  const [page, setPage] = useState(1);
  const [formOpen, setFormOpen] = useState(false);
  const [returnOpen, setReturnOpen] = useState(false);
  const [editing, setEditing] = useState<ICantine | null>(null);
  const [delTarget, setDelTarget] = useState<ICantine | null>(null);

  const classMap = useMemo(() => {
    const m = new Map<number, string>();
    classes?.forEach((c) => m.set(c.classId, c.className));
    return m;
  }, [classes]);

  const filtered = useMemo(() => {
    if (!cantines) return [];
    let result = cantines;
    if (search.trim()) {
      const term = search.toLowerCase();
      result = result.filter((c) =>
        c.nameVolunteer.toLowerCase().includes(term) || c.description.toLowerCase().includes(term));
    }
    if (classFilter) result = result.filter((c) => c.classId === Number(classFilter));
    return result;
  }, [cantines, search, classFilter]);

  // إحصائيات
  const stats = useMemo(() => {
    if (!cantines) return { total: 0, sales: 0, remaining: 0 };
    return {
      total: cantines.reduce((s, c) => s + c.payAmount, 0),
      sales: cantines.length,
      remaining: cantines.reduce((s, c) => s + c.remainingAmount, 0),
    };
  }, [cantines]);

  const totalPages = Math.ceil(filtered.length / PAGE_SIZE);
  const paginated = useMemo(
    () => filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE),
    [filtered, page]
  );

  const handleDelete = async () => {
    if (!delTarget) return;
    try {
      await delM.mutateAsync(delTarget.canteenId);
      toast.success(t("cantine.toast.deleteSuccess"));
      setDelTarget(null);
    } catch (e) { toast.error(getErrorMessage(e)); }
  };

  if (isLoading) return <Loader />;

  return (
    <Screen>
      <View className="p-5 pb-0">
        <PageTitle
          title={t("cantine.title")}
          description={t("cantine.desc")}
          count={filtered.length}
          action={
            canManage ? (
              <View className="flex-row gap-2">
                <Button label="" size="sm" variant="outline" fullWidth={false}
                  icon={<RotateCcw size={15} color={COLORS.burgundy} />}
                  onPress={() => setReturnOpen(true)} />
                <Button label={t("cantine.addBtn")} size="sm" fullWidth={false}
                  icon={<Plus size={16} color="#fff" />}
                  onPress={() => { setEditing(null); setFormOpen(true); }} />
              </View>
            ) : undefined
          }
        />

        {/* إحصائيات */}
        <View className="mt-4 flex-row gap-2">
          <Card className="flex-1">
            <CardContent>
              <TrendingUp size={20} color={COLORS.success} />
              <Text className="mt-1 text-lg font-bold" style={{ color: COLORS.text }}>{stats.total.toLocaleString()}</Text>
              <Text className="text-[10px] text-gray-500">{t("cantine.stats.total")}</Text>
            </CardContent>
          </Card>
          <Card className="flex-1">
            <CardContent>
              <Receipt size={20} color={COLORS.primary} />
              <Text className="mt-1 text-lg font-bold" style={{ color: COLORS.text }}>{stats.sales}</Text>
              <Text className="text-[10px] text-gray-500">{t("cantine.stats.sales")}</Text>
            </CardContent>
          </Card>
          <Card className="flex-1">
            <CardContent>
              <DollarSign size={20} color={COLORS.error} />
              <Text className="mt-1 text-lg font-bold" style={{ color: COLORS.text }}>{stats.remaining.toLocaleString()}</Text>
              <Text className="text-[10px] text-gray-500">{t("cantine.stats.remaining")}</Text>
            </CardContent>
          </Card>
        </View>

        <View className="mt-4">
          <SearchInput value={search} onChange={(v) => { setSearch(v); setPage(1); }} placeholder={t("cantine.searchPlaceholder")} />
        </View>
        <View className="mt-3">
          <ClassSelect value={classFilter} onChange={(v) => { setClassFilter(v); setPage(1); }} label={t("cantine.filterClass")} allowAll />
        </View>
      </View>

      <ScrollView contentContainerClassName="p-5 pt-3" showsVerticalScrollIndicator={false}>
        {paginated.length === 0 ? (
          <EmptyState icon={<ShoppingBag size={28} color={COLORS.primary} />} title={search || classFilter ? t("common.noResults") : t("cantine.empty")} />
        ) : (
          paginated.map((item) => (
            <Card key={item.canteenId} className="mb-3">
              <CardContent>
                <View className="flex-row items-start justify-between">
                  <View className="flex-1">
                    <Text className="text-base font-bold" style={{ color: COLORS.primary }}>{item.nameVolunteer}</Text>
                    <Text className="text-xs text-gray-400">{classMap.get(item.classId) || "—"}</Text>
                    {item.description ? <Text className="mt-0.5 text-xs text-gray-500" numberOfLines={2}>{item.description}</Text> : null}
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

                {/* الأرقام */}
                <View className="mt-3 flex-row gap-2 border-t border-border pt-3">
                  <View className="flex-1 items-center">
                    <Text className="text-[10px] text-gray-500">{t("cantine.table.total")}</Text>
                    <Text className="text-sm font-bold" style={{ color: COLORS.text }}>{item.total.toLocaleString()}</Text>
                  </View>
                  <View className="flex-1 items-center">
                    <Text className="text-[10px] text-gray-500">{t("cantine.table.paid")}</Text>
                    <Text className="text-sm font-bold" style={{ color: COLORS.success }}>{item.payAmount.toLocaleString()}</Text>
                  </View>
                  <View className="flex-1 items-center">
                    <Text className="text-[10px] text-gray-500">{t("cantine.table.remaining")}</Text>
                    {item.remainingAmount > 0 ? (
                      <Text className="text-sm font-bold" style={{ color: COLORS.error }}>{item.remainingAmount.toLocaleString()}</Text>
                    ) : (
                      <Text className="text-sm font-bold" style={{ color: COLORS.success }}>{t("cantine.paid")}</Text>
                    )}
                  </View>
                </View>
              </CardContent>
            </Card>
          ))
        )}

        <Pagination currentPage={page} totalPages={totalPages} onPageChange={setPage} />
      </ScrollView>

      {canManage && (
        <>
          <CantineFormDialog open={formOpen} onClose={() => setFormOpen(false)} editing={editing} />
          <ReturnCantineDialog open={returnOpen} onClose={() => setReturnOpen(false)} />
        </>
      )}
      <ConfirmDialog
        open={delTarget !== null} onClose={() => setDelTarget(null)} onConfirm={handleDelete}
        title={t("cantine.delete.title")} description={t("cantine.delete.desc")}
        confirmLabel={t("common.delete")} cancelLabel={t("common.cancel")}
        loading={delM.isPending} variant="danger"
      />
    </Screen>
  );
}