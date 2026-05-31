import React, { useState, useMemo } from "react";
import { View, Text, Pressable, ScrollView } from "react-native";
import { useTranslation } from "react-i18next";
import {
  Plus, Pencil, Trash2, ClipboardCheck, GraduationCap, Home, BookOpen, Calendar, Check, X,FileText
} from "lucide-react-native";
import {
  Screen, PageTitle, Button, SearchInput, Pagination, EmptyState, Loader,
  ConfirmDialog, Card, CardContent, ClassSelect,
} from "@/shared/components";
import { COLORS } from "@/shared/constants/colors";
import { useToast } from "@/shared/hooks/useToast";
import { getErrorMessage } from "@/shared/lib/axios/axios.instance";
import { usePermissions } from "@/shared/permissions";
import { useAllClasses } from "@/features/classes/hooks/classes.hooks";
import { useApprovedUsers } from "@/features/users/hooks/user.hooks";
import { useAllVolunteerActivities, useDeleteVolunteerActivity } from "../hooks/volunteer-activity.hooks";
import { VolunteerActivityFormDialog } from "../components/VolunteerActivityFormDialog";
import { IVolunteerActivity } from "../types/volunteer-activity.types";

const PAGE_SIZE = 12;

export function VolunteerActivityScreen() {
  const { t } = useTranslation();
  const toast = useToast();
  const { can } = usePermissions();
  const canManage = can("VOLUNTEER_ACTIVITY_MANAGE");

  const { data: activities, isLoading } = useAllVolunteerActivities();
  const { data: classes } = useAllClasses();
  const { data: users } = useApprovedUsers({ enabled: can("USERS_VIEW") || canManage });
  const delM = useDeleteVolunteerActivity();

  const [search, setSearch] = useState("");
  const [classFilter, setClassFilter] = useState("");
  const [page, setPage] = useState(1);
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<IVolunteerActivity | null>(null);
  const [delTarget, setDelTarget] = useState<IVolunteerActivity | null>(null);

  const userMap = useMemo(() => {
    const m = new Map<string, string>();
    users?.forEach((u) => m.set(u.id, u.name));
    return m;
  }, [users]);

  const classMap = useMemo(() => {
    const m = new Map<number, string>();
    classes?.forEach((c) => m.set(c.classId, c.className));
    return m;
  }, [classes]);

  const filtered = useMemo(() => {
    if (!activities) return [];
    let result = activities;
    if (search.trim()) {
      const term = search.toLowerCase();
      result = result.filter((a) =>
        a.topicName.toLowerCase().includes(term) ||
        (userMap.get(a.userId) || "").toLowerCase().includes(term));
    }
    if (classFilter) result = result.filter((a) => a.classId === Number(classFilter));
    return result;
  }, [activities, search, classFilter, userMap]);

  const stats = useMemo(() => ({
    total: activities?.length || 0,
    attended: activities?.filter((a) => a.attendClass).length || 0,
    visited: activities?.filter((a) => a.visitation).length || 0,
    prepared: activities?.filter((a) => a.lessonPreparation).length || 0,
  }), [activities]);

  const totalPages = Math.ceil(filtered.length / PAGE_SIZE);
  const paginated = useMemo(
    () => filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE),
    [filtered, page]
  );

  const handleDelete = async () => {
    if (!delTarget) return;
    try {
      await delM.mutateAsync(delTarget.volunteerActivityId);
      toast.success(t("volunteerActivity.toast.deleteSuccess"));
      setDelTarget(null);
    } catch (e) { toast.error(getErrorMessage(e)); }
  };

  if (isLoading) return <Loader />;

  return (
    <Screen>
      <View className="p-5 pb-0">
        <PageTitle
          title={t("volunteerActivity.title")}
          description={t("volunteerActivity.desc")}
          count={filtered.length}
          action={
            canManage ? (
              <Button label={t("volunteerActivity.addBtn")} size="sm" fullWidth={false}
                icon={<Plus size={16} color="#fff" />}
                onPress={() => { setEditing(null); setFormOpen(true); }} />
            ) : undefined
          }
        />

        {/* إحصائيات */}
        <View className="mt-4 flex-row flex-wrap" style={{ gap: 8 }}>
          {[
            { icon: <ClipboardCheck size={18} color={COLORS.primary} />, label: t("volunteerActivity.stats.total"), value: stats.total },
            { icon: <GraduationCap size={18} color={COLORS.success} />, label: t("volunteerActivity.stats.attended"), value: stats.attended },
            { icon: <Home size={18} color={COLORS.burgundy} />, label: t("volunteerActivity.stats.visited"), value: stats.visited },
            { icon: <BookOpen size={18} color={COLORS.gold} />, label: t("volunteerActivity.stats.prepared"), value: stats.prepared },
          ].map((s, i) => (
            <Card key={i} style={{ width: "48%" }}>
              <CardContent>
                <View className="flex-row items-center justify-between">
                  <View>
                    <Text className="text-lg font-bold" style={{ color: COLORS.text }}>{s.value}</Text>
                    <Text className="text-[10px] text-gray-500">{s.label}</Text>
                  </View>
                  {s.icon}
                </View>
              </CardContent>
            </Card>
          ))}
        </View>

        <View className="mt-4">
          <SearchInput value={search} onChange={(v) => { setSearch(v); setPage(1); }} placeholder={t("volunteerActivity.searchPlaceholder")} />
        </View>
        <View className="mt-3">
          <ClassSelect value={classFilter} onChange={(v) => { setClassFilter(v); setPage(1); }} label={t("volunteerActivity.filterClass")} allowAll />
        </View>
      </View>

      <ScrollView contentContainerClassName="p-5 pt-3" showsVerticalScrollIndicator={false}>
        {paginated.length === 0 ? (
          <EmptyState icon={<ClipboardCheck size={28} color={COLORS.primary} />} title={search || classFilter ? t("common.noResults") : t("volunteerActivity.empty")} />
        ) : (
          paginated.map((activity) => {
            const userName = userMap.get(activity.userId) || activity.userId.substring(0, 6);
            const date = activity.date ? new Date(activity.date).toLocaleDateString("ar-EG", { day: "numeric", month: "short", year: "numeric" }) : "—";
            const indicators = [
              { active: activity.attendClass, icon: <GraduationCap size={12} />, label: t("volunteerActivity.indicators.attend") },
              { active: activity.visitation, icon: <Home size={12} />, label: t("volunteerActivity.indicators.visit") },
              { active: activity.lessonPreparation, icon: <FileText size={12} />, label: t("volunteerActivity.indicators.prep") },
            ];
            return (
              <Card key={activity.volunteerActivityId} className="mb-3">
                <CardContent>
                  {/* الهيدر */}
                  <View className="flex-row items-center gap-3">
                    <View className="h-11 w-11 items-center justify-center rounded-full" style={{ backgroundColor: COLORS.primary }}>
                      <Text className="text-base font-bold text-white">{userName.charAt(0).toUpperCase()}</Text>
                    </View>
                    <View className="flex-1">
                      <Text className="text-base font-bold" style={{ color: COLORS.primary }}>{userName}</Text>
                      <View className="flex-row items-center gap-2">
                        <View className="rounded-full px-2 py-0.5" style={{ backgroundColor: "rgba(26,26,110,0.08)" }}>
                          <Text className="text-[10px]" style={{ color: COLORS.primary }}>{classMap.get(activity.classId) || "—"}</Text>
                        </View>
                        <View className="flex-row items-center gap-1">
                          <Calendar size={10} color={COLORS.textMuted} />
                          <Text className="text-[10px] text-gray-400">{date}</Text>
                        </View>
                      </View>
                    </View>
                    {canManage && (
                      <View className="flex-row gap-1">
                        <Pressable onPress={() => { setEditing(activity); setFormOpen(true); }} hitSlop={6} className="h-8 w-8 items-center justify-center rounded-lg active:bg-gray-100">
                          <Pencil size={14} color={COLORS.textSecondary} />
                        </Pressable>
                        <Pressable onPress={() => setDelTarget(activity)} hitSlop={6} className="h-8 w-8 items-center justify-center rounded-lg active:bg-gray-100">
                          <Trash2 size={14} color={COLORS.burgundy} />
                        </Pressable>
                      </View>
                    )}
                  </View>

                  {/* الموضوع */}
                  {activity.isTopic && activity.topicName ? (
                    <View className="mt-3 flex-row items-start gap-2 rounded-xl p-3" style={{ backgroundColor: "rgba(196,148,61,0.08)" }}>
                      <BookOpen size={16} color={COLORS.gold} />
                      <View className="flex-1">
                        <Text className="text-[10px] uppercase text-gray-500">{t("volunteerActivity.card.topic")}</Text>
                        <Text className="text-sm font-medium" style={{ color: COLORS.primary }}>{activity.topicName}</Text>
                      </View>
                    </View>
                  ) : null}

                  {/* المؤشرات */}
                  <View className="mt-3 flex-row flex-wrap gap-2">
                    {indicators.map((ind, i) => (
                      <View
                        key={i}
                        className="flex-row items-center gap-1 rounded-lg px-2.5 py-1.5"
                        style={{ backgroundColor: ind.active ? "rgba(22,163,74,0.1)" : "#f3f4f6" }}
                      >
                        {ind.active ? <Check size={12} color={COLORS.success} /> : <X size={12} color="#9ca3af" />}
                        <Text className="text-xs font-medium" style={{ color: ind.active ? COLORS.success : "#9ca3af" }}>
                          {ind.label}
                        </Text>
                      </View>
                    ))}
                  </View>
                </CardContent>
              </Card>
            );
          })
        )}
        <Pagination currentPage={page} totalPages={totalPages} onPageChange={setPage} />
      </ScrollView>

      {canManage && (
        <VolunteerActivityFormDialog open={formOpen} onClose={() => setFormOpen(false)} editing={editing} />
      )}
      <ConfirmDialog
        open={delTarget !== null} onClose={() => setDelTarget(null)} onConfirm={handleDelete}
        title={t("volunteerActivity.delete.title")} description={t("volunteerActivity.delete.desc")}
        confirmLabel={t("common.delete")} cancelLabel={t("common.cancel")}
        loading={delM.isPending} variant="danger"
      />
    </Screen>
  );
}