import React, { useState, useMemo } from "react";
import { View, Text, Pressable, ScrollView } from "react-native";
import { useTranslation } from "react-i18next";
import { Plus, Pencil, Trash2, Heart, Calendar, Baby } from "lucide-react-native";
import {
  Screen, PageTitle, Button, SearchInput, EmptyState, Loader,
  ConfirmDialog, Card, CardContent,
} from "@/shared/components";
import { COLORS } from "@/shared/constants/colors";
import { useToast } from "@/shared/hooks/useToast";
import { getErrorMessage } from "@/shared/lib/axios/axios.instance";
import { usePermissions } from "@/shared/permissions";
import { useAllChildren } from "@/features/children/hooks/children.hooks";
import { useAllNeedys, useDeleteNeedy } from "../hooks/needys.hooks";
import { NeedyFormDialog } from "../components/NeedyFormDialog";
import { formatApiDate } from "../utils/date";
import { INeedy } from "../types/needys.types";

export function NeedysScreen() {
  const { t, i18n } = useTranslation();
  const toast = useToast();
  const { can } = usePermissions();
  const canManage = can("NEEDYS_MANAGE");

  const { data: needys, isLoading } = useAllNeedys();
  const { data: children } = useAllChildren();
  const delM = useDeleteNeedy();

  const [search, setSearch] = useState("");
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<INeedy | null>(null);
  const [delTarget, setDelTarget] = useState<INeedy | null>(null);

  const childMap = useMemo(() => {
    const m = new Map<number, string>();
    children?.forEach((c: any) => m.set(c.childId, c.name));
    return m;
  }, [children]);

  const filtered = useMemo(() => {
    if (!needys) return [];
    if (!search.trim()) return needys;
    const term = search.toLowerCase();
    return needys.filter((n) =>
      (childMap.get(n.chiledId) || "").toLowerCase().includes(term) ||
      n.description_visit.toLowerCase().includes(term));
  }, [needys, search, childMap]);

  const handleDelete = async () => {
    if (!delTarget) return;
    try {
      await delM.mutateAsync(delTarget.needyId);
      toast.success(t("needys.toast.deleteSuccess"));
      setDelTarget(null);
    } catch (e) { toast.error(getErrorMessage(e)); }
  };

  if (isLoading) return <Loader />;

  const locale = i18n.language === "ar" ? "ar-EG" : "en-US";

  return (
    <Screen>
      <View className="p-5 pb-0">
        <PageTitle
          title={t("needys.title")}
          description={t("needys.desc")}
          count={filtered.length}
          action={
            canManage ? (
              <Button label={t("needys.addBtn")} size="sm" fullWidth={false}
                icon={<Plus size={16} color="#fff" />}
                onPress={() => { setEditing(null); setFormOpen(true); }} />
            ) : undefined
          }
        />
        <View className="mt-4">
          <SearchInput value={search} onChange={setSearch} placeholder={t("needys.searchPlaceholder")} />
        </View>
      </View>

      <ScrollView contentContainerClassName="p-5 pt-3" showsVerticalScrollIndicator={false}>
        {filtered.length === 0 ? (
          <EmptyState icon={<Heart size={28} color={COLORS.burgundy} />} title={search ? t("common.noResults") : t("needys.empty")} />
        ) : (
          filtered.map((needy) => {
            const childName = childMap.get(needy.chiledId) || `#${needy.chiledId}`;
            return (
              <Card key={needy.needyId} className="mb-3">
                <CardContent>
                  <View className="flex-row items-start justify-between">
                    <View className="flex-row items-start gap-3 flex-1">
                      <View className="h-11 w-11 items-center justify-center rounded-full" style={{ backgroundColor: "rgba(225,29,72,0.1)" }}>
                        <Baby size={22} color={COLORS.burgundy} />
                      </View>
                      <View className="flex-1">
                        <Text className="text-base font-bold" style={{ color: COLORS.primary }}>{childName}</Text>
                        <View className="mt-0.5 flex-row items-center gap-1">
                          <Calendar size={11} color={COLORS.textMuted} />
                          <Text className="text-xs text-gray-400">{formatApiDate(needy.visitDate, locale)}</Text>
                        </View>
                      </View>
                    </View>
                    {canManage && (
                      <View className="flex-row gap-1">
                        <Pressable onPress={() => { setEditing(needy); setFormOpen(true); }} hitSlop={6} className="h-8 w-8 items-center justify-center rounded-lg active:bg-gray-100">
                          <Pencil size={14} color={COLORS.textSecondary} />
                        </Pressable>
                        <Pressable onPress={() => setDelTarget(needy)} hitSlop={6} className="h-8 w-8 items-center justify-center rounded-lg active:bg-gray-100">
                          <Trash2 size={14} color={COLORS.burgundy} />
                        </Pressable>
                      </View>
                    )}
                  </View>

                  {/* وصف الزيارة */}
                  {needy.description_visit ? (
                    <View className="mt-3 rounded-xl p-3" style={{ backgroundColor: "rgba(26,26,110,0.04)" }}>
                      <Text className="text-[10px] uppercase text-gray-500">{t("needys.card.visitNote")}</Text>
                      <Text className="mt-0.5 text-sm" style={{ color: COLORS.text }}>{needy.description_visit}</Text>
                    </View>
                  ) : null}
                </CardContent>
              </Card>
            );
          })
        )}
      </ScrollView>

      {canManage && (
        <NeedyFormDialog open={formOpen} onClose={() => setFormOpen(false)} editing={editing} />
      )}
      <ConfirmDialog
        open={delTarget !== null} onClose={() => setDelTarget(null)} onConfirm={handleDelete}
        title={t("needys.delete.title")} description={t("needys.delete.desc")}
        confirmLabel={t("common.delete")} cancelLabel={t("common.cancel")}
        loading={delM.isPending} variant="danger"
      />
    </Screen>
  );
}