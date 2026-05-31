import React, { useState, useMemo } from "react";
import { View, Text, ScrollView } from "react-native";
import { useTranslation } from "react-i18next";
import { Plus, Pencil, Trash2, Zap, Check, Award } from "lucide-react-native";
import {
  Screen, PageTitle, Button, SearchInput, EmptyState, Loader,
  ConfirmDialog, Card, CardContent,
} from "@/shared/components";
import { COLORS } from "@/shared/constants/colors";
import { useToast } from "@/shared/hooks/useToast";
import { getErrorMessage } from "@/shared/lib/axios/axios.instance";
import { usePermissions } from "@/shared/permissions";
import {
  usePointScores, useDeletePointScore, useActivatePointScore,
} from "../hooks/point-score.hooks";
import { PointScoreFormDialog } from "../components/PointScoreFormDialog";
import { IPointScore } from "../types/point-score.types";

export function PointScoreScreen() {
  const { t } = useTranslation();
  const toast = useToast();
  const { can } = usePermissions();
  const canManage = can("POINT_SCORE_MANAGE");

  const { data: scores, isLoading } = usePointScores();
  const deleteScore = useDeletePointScore();
  const activateScore = useActivatePointScore();

  const [search, setSearch] = useState("");
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<IPointScore | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<IPointScore | null>(null);

  const filtered = useMemo(() => {
    if (!scores) return [];
    if (!search.trim()) return scores;
    return scores.filter((s) => s.name.toLowerCase().includes(search.toLowerCase()));
  }, [scores, search]);

  const handleActivate = async (id: number) => {
    try {
      await activateScore.mutateAsync(id);
      toast.success(t("pointScore.toast.activateSuccess"));
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await deleteScore.mutateAsync(deleteTarget.setPointScoreId);
      toast.success(t("pointScore.toast.deleteSuccess"));
      setDeleteTarget(null);
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  };

  const scoreLabels: { key: keyof IPointScore; label: string }[] = [
    { key: "topicScore", label: t("pointScore.fields.topic") },
    { key: "preparationScore", label: t("pointScore.fields.preparation") },
    { key: "visitScore", label: t("pointScore.fields.visit") },
    { key: "attendClassScore", label: t("pointScore.fields.classAttend") },
    { key: "attendVolunteersMeetingScore", label: t("pointScore.fields.meeting") },
    { key: "festivalwinScore", label: t("pointScore.fields.festivalWin") },
    { key: "functionScore", label: t("pointScore.fields.function") },
    { key: "festivalwinIsLeadScore", label: t("pointScore.fields.leadWin") },
  ];

  if (isLoading) return <Loader />;

  return (
    <Screen>
      <ScrollView contentContainerClassName="p-5" showsVerticalScrollIndicator={false}>
        <PageTitle
          title={t("pointScore.title")}
          description={t("pointScore.desc")}
          count={filtered.length}
          action={
            canManage ? (
              <Button
                label={t("pointScore.addBtn")}
                size="sm" fullWidth={false}
                icon={<Plus size={16} color="#fff" />}
                onPress={() => { setEditing(null); setFormOpen(true); }}
              />
            ) : undefined
          }
        />

        <View className="mt-4">
          <SearchInput value={search} onChange={setSearch} placeholder={t("pointScore.searchPlaceholder")} />
        </View>

        <View className="mt-4">
          {filtered.length === 0 ? (
            <EmptyState
              icon={<Award size={28} color={COLORS.primary} />}
              title={search ? t("common.noResults") : t("pointScore.empty")}
            />
          ) : (
            filtered.map((score) => (
              <Card
                key={score.setPointScoreId}
                className="mb-3"
                style={score.isActive ? { borderWidth: 2, borderColor: COLORS.success } : undefined}
              >
                <CardContent>
                  {/* Header */}
                  <View className="flex-row items-start justify-between">
                    <View className="flex-row items-center gap-3">
                      <View
                        className="h-11 w-11 items-center justify-center rounded-xl"
                        style={{ backgroundColor: score.isActive ? "rgba(22,163,74,0.1)" : "rgba(26,26,110,0.08)" }}
                      >
                        <Award size={22} color={score.isActive ? COLORS.success : COLORS.primary} />
                      </View>
                      <View>
                        <Text className="text-base font-bold" style={{ color: COLORS.primary }}>
                          {score.name}
                        </Text>
                        {score.isActive && (
                          <View className="mt-0.5 flex-row items-center gap-1 self-start rounded-full px-2 py-0.5" style={{ backgroundColor: "rgba(22,163,74,0.12)" }}>
                            <Check size={10} color={COLORS.success} />
                            <Text className="text-[10px] font-bold" style={{ color: COLORS.success }}>
                              {t("pointScore.active")}
                            </Text>
                          </View>
                        )}
                      </View>
                    </View>

                    {canManage && (
                      <View className="flex-row gap-1">
                        <Button
                          label="" size="sm" variant="ghost" fullWidth={false}
                          icon={<Pencil size={15} color={COLORS.textSecondary} />}
                          onPress={() => { setEditing(score); setFormOpen(true); }}
                        />
                        <Button
                          label="" size="sm" variant="ghost" fullWidth={false}
                          icon={<Trash2 size={15} color={COLORS.burgundy} />}
                          onPress={() => setDeleteTarget(score)}
                        />
                      </View>
                    )}
                  </View>

                  {/* شبكة الدرجات */}
                  <View className="mt-4 flex-row flex-wrap" style={{ gap: 8 }}>
                    {scoreLabels.map(({ key, label }) => (
                      <View
                        key={key as string}
                        className="items-center rounded-lg bg-gray-50 py-2"
                        style={{ width: "22%" }}
                      >
                        <Text className="text-base font-bold" style={{ color: COLORS.primary }}>
                          {String(score[key])}
                        </Text>
                        <Text className="text-[9px] text-gray-500" numberOfLines={1}>
                          {label}
                        </Text>
                      </View>
                    ))}
                  </View>

                  {/* تفعيل */}
                  {canManage && !score.isActive && (
                    <Button
                      label={t("pointScore.activate")}
                      size="sm" variant="outline"
                      icon={<Zap size={14} color={COLORS.primary} />}
                      onPress={() => handleActivate(score.setPointScoreId)}
                      loading={activateScore.isPending}
                      className="mt-3"
                    />
                  )}
                </CardContent>
              </Card>
            ))
          )}
        </View>
      </ScrollView>

      {canManage && (
        <PointScoreFormDialog
          open={formOpen}
          onClose={() => setFormOpen(false)}
          editing={editing}
        />
      )}

      <ConfirmDialog
        open={deleteTarget !== null}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        title={t("pointScore.delete.title")}
        description={t("pointScore.delete.desc", { name: deleteTarget?.name ?? "" })}
        confirmLabel={t("pointScore.delete.confirm")}
        cancelLabel={t("pointScore.delete.cancel")}
        loading={deleteScore.isPending}
        variant="danger"
      />
    </Screen>
  );
}