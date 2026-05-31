import React, { useState, useMemo } from "react";
import { View, Text, Pressable, ScrollView } from "react-native";
import { useTranslation } from "react-i18next";
import { Plus, Pencil, Trash2, ClipboardList, CheckCircle2, Clock, Trophy, Users } from "lucide-react-native";
import {
  Screen, PageTitle, Button, SearchInput, EmptyState, Loader,
  ConfirmDialog, Card, CardContent,
} from "@/shared/components";
import { COLORS } from "@/shared/constants/colors";
import { useToast } from "@/shared/hooks/useToast";
import { getErrorMessage } from "@/shared/lib/axios/axios.instance";
import { usePermissions } from "@/shared/permissions";
import { useAllTasks, useAllTaskUsers, useDeleteTask } from "../hooks/tasks.hooks";
import { TaskFormDialog } from "../components/TaskFormDialog";
import { TaskAssignDialog } from "../components/TaskAssignDialog";
import { ITask } from "../types/tasks.types";

type Filter = "all" | "done" | "pending";

export function TasksScreen() {
  const { t } = useTranslation();
  const toast = useToast();
  const { can } = usePermissions();
  const canManage = can("TASKS_MANAGE");

  const { data: tasks, isLoading } = useAllTasks();
  const { data: taskUsers } = useAllTaskUsers();
  const delM = useDeleteTask();

  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<Filter>("all");
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<ITask | null>(null);
  const [delTarget, setDelTarget] = useState<ITask | null>(null);
  const [assignTask, setAssignTask] = useState<ITask | null>(null);

  // عدد الأعضاء لكل مهمة + قائمة الـ IDs
  const usersByTask = useMemo(() => {
    const map = new Map<number, string[]>();
    taskUsers?.forEach((tu) => {
      const list = map.get(tu.taskId) || [];
      list.push(tu.userId);
      map.set(tu.taskId, list);
    });
    return map;
  }, [taskUsers]);

  const filtered = useMemo(() => {
    if (!tasks) return [];
    let result = tasks;
    if (search.trim()) {
      const term = search.toLowerCase();
      result = result.filter((tk) => tk.taskDescription.toLowerCase().includes(term));
    }
    if (filter === "done") result = result.filter((tk) => tk.status);
    if (filter === "pending") result = result.filter((tk) => !tk.status);
    return result;
  }, [tasks, search, filter]);

  const stats = useMemo(() => ({
    total: tasks?.length || 0,
    done: tasks?.filter((t) => t.status).length || 0,
    score: tasks?.reduce((s, t) => s + t.taskScore, 0) || 0,
  }), [tasks]);

  const handleDelete = async () => {
    if (!delTarget) return;
    try {
      await delM.mutateAsync(delTarget.taskId);
      toast.success(t("tasks.toast.deleteSuccess"));
      setDelTarget(null);
    } catch (e) { toast.error(getErrorMessage(e)); }
  };

  if (isLoading) return <Loader />;

  const FILTERS: { key: Filter; label: string }[] = [
    { key: "all", label: t("tasks.filters.all") },
    { key: "done", label: t("tasks.filters.done") },
    { key: "pending", label: t("tasks.filters.pending") },
  ];

  return (
    <Screen>
      <View className="p-5 pb-0">
        <PageTitle
          title={t("tasks.title")}
          description={t("tasks.desc")}
          count={stats.total}
          action={
            canManage ? (
              <Button label={t("tasks.addBtn")} size="sm" fullWidth={false}
                icon={<Plus size={16} color="#fff" />}
                onPress={() => { setEditing(null); setFormOpen(true); }} />
            ) : undefined
          }
        />

        {/* إحصائيات */}
        <View className="mt-4 flex-row gap-2">
          <Card className="flex-1">
            <CardContent>
              <ClipboardList size={18} color={COLORS.primary} />
              <Text className="mt-1 text-lg font-bold" style={{ color: COLORS.text }}>{stats.total}</Text>
              <Text className="text-[10px] text-gray-500">{t("tasks.stats.total")}</Text>
            </CardContent>
          </Card>
          <Card className="flex-1">
            <CardContent>
              <CheckCircle2 size={18} color={COLORS.success} />
              <Text className="mt-1 text-lg font-bold" style={{ color: COLORS.text }}>{stats.done}</Text>
              <Text className="text-[10px] text-gray-500">{t("tasks.stats.done")}</Text>
            </CardContent>
          </Card>
          <Card className="flex-1">
            <CardContent>
              <Trophy size={18} color={COLORS.gold} />
              <Text className="mt-1 text-lg font-bold" style={{ color: COLORS.text }}>{stats.score}</Text>
              <Text className="text-[10px] text-gray-500">{t("tasks.stats.totalScore")}</Text>
            </CardContent>
          </Card>
        </View>

        <View className="mt-4">
          <SearchInput value={search} onChange={setSearch} placeholder={t("tasks.searchPlaceholder")} />
        </View>

        {/* فلتر الحالة */}
        <View className="mt-3 flex-row gap-2">
          {FILTERS.map((f) => (
            <Button
              key={f.key}
              label={f.label}
              size="sm"
              variant={filter === f.key ? "primary" : "outline"}
              onPress={() => setFilter(f.key)}
              className="flex-1"
            />
          ))}
        </View>
      </View>

      <ScrollView contentContainerClassName="p-5 pt-4" showsVerticalScrollIndicator={false}>
        {filtered.length === 0 ? (
          <EmptyState icon={<ClipboardList size={28} color={COLORS.primary} />} title={search || filter !== "all" ? t("common.noResults") : t("tasks.empty")} />
        ) : (
          filtered.map((task) => {
            const memberCount = usersByTask.get(task.taskId)?.length || 0;
            return (
              <Card
                key={task.taskId}
                className="mb-3"
                style={task.status ? { borderWidth: 1, borderColor: "rgba(22,163,74,0.3)" } : undefined}
              >
                <CardContent>
                  {/* الوصف + الحالة */}
                  <View className="flex-row items-start justify-between">
                    <View className="flex-row items-start gap-3 flex-1">
                      <View className="h-11 w-11 items-center justify-center rounded-xl" style={{ backgroundColor: "rgba(26,26,110,0.08)" }}>
                        <ClipboardList size={22} color={COLORS.primary} />
                      </View>
                      <Text className="flex-1 text-base font-bold" style={{ color: COLORS.primary }} numberOfLines={3}>
                        {task.taskDescription}
                      </Text>
                    </View>
                  </View>

                  {/* badges */}
                  <View className="mt-3 flex-row flex-wrap gap-2">
                    <View className="flex-row items-center gap-1 rounded-full px-2.5 py-1"
                      style={{ backgroundColor: task.status ? "rgba(22,163,74,0.12)" : "rgba(196,148,61,0.12)" }}>
                      {task.status ? <CheckCircle2 size={11} color={COLORS.success} /> : <Clock size={11} color={COLORS.gold} />}
                      <Text className="text-[11px] font-bold" style={{ color: task.status ? COLORS.success : COLORS.gold }}>
                        {task.status ? t("tasks.status.done") : t("tasks.status.pending")}
                      </Text>
                    </View>
                    <View className="flex-row items-center gap-1 rounded-full px-2.5 py-1" style={{ backgroundColor: "rgba(196,148,61,0.1)" }}>
                      <Trophy size={11} color={COLORS.gold} />
                      <Text className="text-[11px] font-bold" style={{ color: COLORS.gold }}>{task.taskScore} {t("tasks.card.pts")}</Text>
                    </View>
                    <Pressable
                      onPress={() => setAssignTask(task)}
                      className="flex-row items-center gap-1 rounded-full px-2.5 py-1"
                      style={{ backgroundColor: "rgba(139,26,58,0.1)" }}
                    >
                      <Users size={11} color={COLORS.burgundy} />
                      <Text className="text-[11px] font-bold" style={{ color: COLORS.burgundy }}>
                        {memberCount} {t("tasks.card.members")}
                      </Text>
                    </Pressable>
                  </View>

                  {/* أزرار الإدارة */}
                  {canManage && (
                    <View className="mt-3 flex-row gap-2 border-t border-border pt-3">
                      <Button label={t("tasks.card.assign")} size="sm" variant="outline"
                        icon={<Users size={13} color={COLORS.primary} />}
                        onPress={() => setAssignTask(task)} className="flex-1" />
                      <Button label="" size="sm" variant="ghost" fullWidth={false}
                        icon={<Pencil size={15} color={COLORS.textSecondary} />}
                        onPress={() => { setEditing(task); setFormOpen(true); }} />
                      <Button label="" size="sm" variant="ghost" fullWidth={false}
                        icon={<Trash2 size={15} color={COLORS.burgundy} />}
                        onPress={() => setDelTarget(task)} />
                    </View>
                  )}
                </CardContent>
              </Card>
            );
          })
        )}
      </ScrollView>

      {canManage && (
        <TaskFormDialog open={formOpen} onClose={() => setFormOpen(false)} editing={editing} />
      )}
      <TaskAssignDialog
        open={assignTask !== null}
        onClose={() => setAssignTask(null)}
        task={assignTask}
        assignedUserIds={assignTask ? (usersByTask.get(assignTask.taskId) || []) : []}
      />
      <ConfirmDialog
        open={delTarget !== null} onClose={() => setDelTarget(null)} onConfirm={handleDelete}
        title={t("tasks.delete.title")} description={t("tasks.delete.desc")}
        confirmLabel={t("common.delete")} cancelLabel={t("common.cancel")}
        loading={delM.isPending} variant="danger"
      />
    </Screen>
  );
}