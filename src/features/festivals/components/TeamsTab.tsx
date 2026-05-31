import React, { useState, useMemo } from "react";
import { View, Text, Pressable } from "react-native";
import { useTranslation } from "react-i18next";
import { Plus, Pencil, Trash2, Trophy, Users } from "lucide-react-native";
import {
  Button, SearchInput, EmptyState, Loader, ConfirmDialog, Card, CardContent,
} from "@/shared/components";
import { COLORS } from "@/shared/constants/colors";
import { useToast } from "@/shared/hooks/useToast";
import { getErrorMessage } from "@/shared/lib/axios/axios.instance";
import { usePermissions } from "@/shared/permissions";
import {
  useFamilies, useFestivals, useClassifications,
  useAddFamily, useEditFamily, useDeleteFamily, useToggleWin,
} from "../hooks/festivals.hooks";
import { TeamFormDialog } from "./TeamFormDialog";
import { IFestivalFamily } from "../types/festivals.types";

export function TeamsTab() {
  const { t } = useTranslation();
  const toast = useToast();
  const { can } = usePermissions();
  const canManage = can("FAMILY_MANAGE");

  const { data: teams, isLoading } = useFamilies();
  const { data: festivals } = useFestivals();
  const { data: classifications } = useClassifications();
  const addM = useAddFamily();
  const editM = useEditFamily();
  const delM = useDeleteFamily();
  const toggleWin = useToggleWin();

  const [search, setSearch] = useState("");
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<IFestivalFamily | null>(null);
  const [delTarget, setDelTarget] = useState<IFestivalFamily | null>(null);

  const filtered = useMemo(
    () => teams?.filter((tm) => tm.festivalFamilyName.toLowerCase().includes(search.toLowerCase())) || [],
    [teams, search]
  );

  const festivalName = (id: number) => festivals?.find((f) => f.churchFestivalId === id)?.churchFestivalName;
  const classificationName = (id: number) => classifications?.find((c) => c.classificationFestivalFamilyId === id)?.classificationName;

  const handleSubmit = async (data: { name: string; festivalId: number; classificationId: number }) => {
    const payload = {
      festivalFamilyName: data.name,
      churchFestivalId: data.festivalId,
      classificationId: data.classificationId,
    };
    try {
      if (editing) {
        await editM.mutateAsync({ id: editing.festivalFamilyId, payload });
        toast.success(t("festivals.toast.editSuccess"));
      } else {
        await addM.mutateAsync(payload);
        toast.success(t("festivals.toast.addSuccess"));
      }
      setFormOpen(false);
    } catch (e) { toast.error(getErrorMessage(e)); }
  };

  const handleToggleWin = async (team: IFestivalFamily) => {
    try {
      await toggleWin.mutateAsync({ id: team.festivalFamilyId, current: team.winStatus });
    } catch (e) { toast.error(getErrorMessage(e)); }
  };

  const handleDelete = async () => {
    if (!delTarget) return;
    try {
      await delM.mutateAsync(delTarget.festivalFamilyId);
      toast.success(t("festivals.toast.deleteSuccess"));
      setDelTarget(null);
    } catch (e) { toast.error(getErrorMessage(e)); }
  };

  if (isLoading) return <Loader />;

  return (
    <View>
      <View className="mb-4 flex-row items-center gap-2">
        <View className="flex-1">
          <SearchInput value={search} onChange={setSearch} placeholder={t("teams.search")} />
        </View>
        {canManage && (
          <Button label="" size="md" fullWidth={false} icon={<Plus size={18} color="#fff" />} onPress={() => { setEditing(null); setFormOpen(true); }} />
        )}
      </View>

      {filtered.length === 0 ? (
        <EmptyState icon={<Users size={28} color={COLORS.primary} />} title={t("teams.empty")} />
      ) : (
        filtered.map((team) => {
          const isWinner = team.winStatus === 1;
          return (
            <Card
              key={team.festivalFamilyId}
              className="mb-3"
              style={isWinner ? { borderWidth: 2, borderColor: COLORS.gold } : undefined}
            >
              <CardContent>
                <View className="flex-row items-start justify-between">
                  <View className="flex-row items-center gap-3">
                    <View
                      className="h-11 w-11 items-center justify-center rounded-xl"
                      style={{ backgroundColor: isWinner ? "rgba(196,148,61,0.15)" : "rgba(26,26,110,0.08)" }}
                    >
                      {isWinner ? <Trophy size={22} color={COLORS.gold} /> : <Users size={22} color={COLORS.primary} />}
                    </View>
                    <View>
                      <Text className="text-base font-bold" style={{ color: COLORS.primary }}>
                        {team.festivalFamilyName}
                      </Text>
                      <Text className="text-xs text-gray-500">{festivalName(team.churchFestivalId)}</Text>
                    </View>
                  </View>
                  {canManage && (
                    <View className="flex-row gap-1">
                      <Pressable onPress={() => { setEditing(team); setFormOpen(true); }} hitSlop={6} className="h-8 w-8 items-center justify-center rounded-lg active:bg-gray-100">
                        <Pencil size={14} color={COLORS.textSecondary} />
                      </Pressable>
                      <Pressable onPress={() => setDelTarget(team)} hitSlop={6} className="h-8 w-8 items-center justify-center rounded-lg active:bg-gray-100">
                        <Trash2 size={14} color={COLORS.burgundy} />
                      </Pressable>
                    </View>
                  )}
                </View>

                <View className="mt-3 flex-row items-center justify-between border-t border-border pt-3">
                  <View className="rounded-full bg-gray-100 px-2.5 py-1">
                    <Text className="text-xs text-gray-600">{classificationName(team.classificationId)}</Text>
                  </View>
                  {canManage ? (
                    <Button
                      label={isWinner ? t("teams.winner") : t("teams.markWinner")}
                      size="sm" fullWidth={false}
                      variant={isWinner ? "gold" : "outline"}
                      icon={<Trophy size={13} color={isWinner ? "#fff" : COLORS.primary} />}
                      onPress={() => handleToggleWin(team)}
                      loading={toggleWin.isPending}
                    />
                  ) : isWinner ? (
                    <View className="flex-row items-center gap-1 rounded-full px-2.5 py-1" style={{ backgroundColor: "rgba(196,148,61,0.15)" }}>
                      <Trophy size={11} color={COLORS.gold} />
                      <Text className="text-xs font-bold" style={{ color: COLORS.gold }}>{t("teams.winner")}</Text>
                    </View>
                  ) : null}
                </View>
              </CardContent>
            </Card>
          );
        })
      )}

      {canManage && (
        <TeamFormDialog
          open={formOpen}
          onClose={() => setFormOpen(false)}
          onSubmit={handleSubmit}
          editing={editing}
          loading={addM.isPending || editM.isPending}
        />
      )}
      <ConfirmDialog
        open={delTarget !== null} onClose={() => setDelTarget(null)} onConfirm={handleDelete}
        title={t("teams.delete")} description={t("teams.deleteDesc", { name: delTarget?.festivalFamilyName ?? "" })}
        confirmLabel={t("common.delete")} cancelLabel={t("common.cancel")}
        loading={delM.isPending} variant="danger"
      />
    </View>
  );
}