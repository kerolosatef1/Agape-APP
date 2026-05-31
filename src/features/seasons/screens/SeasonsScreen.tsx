import React, { useState, useMemo } from "react";
import { View, Text, Pressable, ScrollView } from "react-native";
import { useTranslation } from "react-i18next";
import { Plus, Pencil, Trash2, Zap, Calendar, CheckCircle2 } from "lucide-react-native";
import {
  Screen, PageTitle, Button, SearchInput, Pagination,
  EmptyState, Loader, ConfirmDialog, Card, CardContent,
} from "@/shared/components";
import { COLORS } from "@/shared/constants/colors";
import { useToast } from "@/shared/hooks/useToast";
import { getErrorMessage } from "@/shared/lib/axios/axios.instance";
import { usePermissions } from "@/shared/permissions";
import { useAllSeasons, useDeleteSeason } from "../hooks/seasons.hooks";
import { SeasonFormDialog } from "../components/SeasonFormDialog";
import { ActivateSeasonDialog } from "../components/ActivateSeasonDialog";
import { ISeason } from "../types/seasons.types";

const PAGE_SIZE = 10;

export function SeasonsScreen() {
  const { t } = useTranslation();
  const toast = useToast();
  const { can } = usePermissions();
  const canManage = can("SEASONS_MANAGE");
  const canActivate = can("SEASONS_ACTIVATE");

  const { data: seasons, isLoading } = useAllSeasons();
  const deleteSeason = useDeleteSeason();

  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<ISeason | null>(null);
  const [activateTarget, setActivateTarget] = useState<ISeason | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<ISeason | null>(null);

  // فلترة + الموسم النشط أولاً
  const sorted = useMemo(() => {
    let result = seasons || [];
    if (search.trim()) {
      const term = search.toLowerCase();
      result = result.filter((s) => s.seasonName.toLowerCase().includes(term));
    }
    return [...result].sort((a, b) => Number(b.isActive) - Number(a.isActive));
  }, [seasons, search]);

  const totalPages = Math.ceil(sorted.length / PAGE_SIZE);
  const paginated = useMemo(
    () => sorted.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE),
    [sorted, page]
  );

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await deleteSeason.mutateAsync(deleteTarget.seasonId);
      toast.success(t("seasons.toast.deleteSuccess"));
      setDeleteTarget(null);
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  };

  if (isLoading) return <Loader />;

  return (
    <Screen>
      <ScrollView contentContainerClassName="p-5" showsVerticalScrollIndicator={false}>
        <PageTitle
          title={t("seasons.title")}
          description={t("seasons.desc")}
          count={seasons?.length}
          action={
            canManage ? (
              <Button
                label={t("seasons.addBtn")}
                size="sm" fullWidth={false}
                icon={<Plus size={16} color="#fff" />}
                onPress={() => { setEditing(null); setFormOpen(true); }}
              />
            ) : undefined
          }
        />

        {(seasons?.length || 0) > 0 && (
          <View className="mt-4">
            <SearchInput
              value={search}
              onChange={(v) => { setSearch(v); setPage(1); }}
              placeholder={t("seasons.searchPlaceholder")}
            />
          </View>
        )}

        <View className="mt-4">
          {paginated.length === 0 ? (
            <EmptyState
              icon={<Calendar size={28} color={COLORS.primary} />}
              title={search ? t("common.noResults") : t("seasons.empty")}
            />
          ) : (
            paginated.map((season) => (
              <Card
                key={season.seasonId}
                className="mb-3"
                style={
                  season.isActive
                    ? { borderWidth: 2, borderColor: COLORS.success }
                    : undefined
                }
              >
                <CardContent>
                  {/* Header */}
                  <View className="flex-row items-start justify-between">
                    <View className="flex-row items-center gap-3">
                      <View
                        className="h-11 w-11 items-center justify-center rounded-xl"
                        style={{
                          backgroundColor: season.isActive
                            ? "rgba(22,163,74,0.12)"
                            : "rgba(26,26,110,0.08)",
                        }}
                      >
                        <Calendar
                          size={22}
                          color={season.isActive ? COLORS.success : COLORS.primary}
                        />
                      </View>
                      <View>
                        <Text className="text-base font-bold" style={{ color: COLORS.primary }}>
                          {season.seasonName}
                        </Text>
                        <Text className="text-xs text-gray-500">
                          {season.date ? new Date(season.date).toLocaleDateString("ar-EG") : "—"}
                        </Text>
                      </View>
                    </View>

                    {season.isActive && (
                      <View className="flex-row items-center gap-1 rounded-full px-2.5 py-1" style={{ backgroundColor: "rgba(22,163,74,0.12)" }}>
                        <CheckCircle2 size={12} color={COLORS.success} />
                        <Text className="text-xs font-bold" style={{ color: COLORS.success }}>
                          {t("seasons.active")}
                        </Text>
                      </View>
                    )}
                  </View>

                  {/* Actions */}
                  {(canManage || canActivate) && (
                    <View className="mt-4 flex-row gap-2 border-t border-border pt-3">
                      {canManage && (
                        <Button
                          label={t("seasons.editBtn")}
                          size="sm" variant="outline"
                          icon={<Pencil size={13} color={COLORS.primary} />}
                          onPress={() => { setEditing(season); setFormOpen(true); }}
                          className="flex-1"
                        />
                      )}
                      {canActivate && !season.isActive && (
                        <Button
                          label={t("seasons.activateBtn")}
                          size="sm" variant="primary"
                          icon={<Zap size={13} color="#fff" />}
                          onPress={() => setActivateTarget(season)}
                          className="flex-1"
                        />
                      )}
                      {canManage && !season.isActive && (
                        <Button
                          label=""
                          size="sm" variant="danger"
                          fullWidth={false}
                          icon={<Trash2 size={15} color="#fff" />}
                          onPress={() => setDeleteTarget(season)}
                        />
                      )}
                    </View>
                  )}
                </CardContent>
              </Card>
            ))
          )}
        </View>

        <Pagination currentPage={page} totalPages={totalPages} onPageChange={setPage} />
      </ScrollView>

      {/* Dialogs */}
      {canManage && (
        <SeasonFormDialog
          open={formOpen}
          onClose={() => setFormOpen(false)}
          editing={editing}
        />
      )}
      {canActivate && (
        <ActivateSeasonDialog
          open={activateTarget !== null}
          onClose={() => setActivateTarget(null)}
          season={activateTarget}
        />
      )}
      <ConfirmDialog
        open={deleteTarget !== null}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        title={t("seasons.delete.title")}
        description={t("seasons.delete.desc", { name: deleteTarget?.seasonName ?? "" })}
        confirmLabel={t("seasons.delete.confirm")}
        cancelLabel={t("seasons.delete.cancel")}
        loading={deleteSeason.isPending}
        variant="danger"
      />
    </Screen>
  );
}