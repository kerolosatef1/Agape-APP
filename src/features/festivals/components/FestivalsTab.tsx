import React, { useState, useMemo } from "react";
import { View, Text, Pressable } from "react-native";
import { useTranslation } from "react-i18next";
import { Plus, Pencil, Trash2, PartyPopper } from "lucide-react-native";
import {
  Button, SearchInput, EmptyState, Loader, ConfirmDialog, Card, CardContent,
} from "@/shared/components";
import { COLORS } from "@/shared/constants/colors";
import { useToast } from "@/shared/hooks/useToast";
import { getErrorMessage } from "@/shared/lib/axios/axios.instance";
import { usePermissions } from "@/shared/permissions";
import {
  useFestivals, useAddFestival, useEditFestival, useDeleteFestival,
} from "../hooks/festivals.hooks";
import { SimpleNameDialog } from "./SimpleNameDialog";
import { IChurchFestival } from "../types/festivals.types";

export function FestivalsTab() {
  const { t } = useTranslation();
  const toast = useToast();
  const { can } = usePermissions();
  const canManage = can("FESTIVAL_MANAGE");

  const { data: festivals, isLoading } = useFestivals();
  const addM = useAddFestival();
  const editM = useEditFestival();
  const delM = useDeleteFestival();

  const [search, setSearch] = useState("");
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<IChurchFestival | null>(null);
  const [delTarget, setDelTarget] = useState<IChurchFestival | null>(null);

  const filtered = useMemo(
    () => festivals?.filter((f) => f.churchFestivalName.toLowerCase().includes(search.toLowerCase())) || [],
    [festivals, search]
  );

  const handleSubmit = async (name: string) => {
    try {
      if (editing) {
        await editM.mutateAsync({ id: editing.churchFestivalId, payload: { churchFestivalName: name } });
        toast.success(t("festivals.toast.editSuccess"));
      } else {
        await addM.mutateAsync({ churchFestivalName: name });
        toast.success(t("festivals.toast.addSuccess"));
      }
      setFormOpen(false);
    } catch (e) { toast.error(getErrorMessage(e)); }
  };

  const handleDelete = async () => {
    if (!delTarget) return;
    try {
      await delM.mutateAsync(delTarget.churchFestivalId);
      toast.success(t("festivals.toast.deleteSuccess"));
      setDelTarget(null);
    } catch (e) { toast.error(getErrorMessage(e)); }
  };

  if (isLoading) return <Loader />;

  return (
    <View>
      <View className="mb-4 flex-row items-center gap-2">
        <View className="flex-1">
          <SearchInput value={search} onChange={setSearch} placeholder={t("festivals.search")} />
        </View>
        {canManage && (
          <Button
            label="" size="md" fullWidth={false}
            icon={<Plus size={18} color="#fff" />}
            onPress={() => { setEditing(null); setFormOpen(true); }}
          />
        )}
      </View>

      {filtered.length === 0 ? (
        <EmptyState icon={<PartyPopper size={28} color={COLORS.gold} />} title={t("festivals.empty")} />
      ) : (
        filtered.map((f) => (
          <Card key={f.churchFestivalId} className="mb-3">
            <CardContent>
              <View className="flex-row items-center justify-between">
                <View className="flex-row items-center gap-3">
                  <View className="h-11 w-11 items-center justify-center rounded-xl" style={{ backgroundColor: "rgba(196,148,61,0.12)" }}>
                    <PartyPopper size={22} color={COLORS.gold} />
                  </View>
                  <Text className="text-base font-bold" style={{ color: COLORS.primary }}>
                    {f.churchFestivalName}
                  </Text>
                </View>
                {canManage && (
                  <View className="flex-row gap-1">
                    <Pressable onPress={() => { setEditing(f); setFormOpen(true); }} hitSlop={6} className="h-8 w-8 items-center justify-center rounded-lg active:bg-gray-100">
                      <Pencil size={14} color={COLORS.textSecondary} />
                    </Pressable>
                    <Pressable onPress={() => setDelTarget(f)} hitSlop={6} className="h-8 w-8 items-center justify-center rounded-lg active:bg-gray-100">
                      <Trash2 size={14} color={COLORS.burgundy} />
                    </Pressable>
                  </View>
                )}
              </View>
            </CardContent>
          </Card>
        ))
      )}

      {canManage && (
        <SimpleNameDialog
          open={formOpen}
          onClose={() => setFormOpen(false)}
          onSubmit={handleSubmit}
          initialName={editing?.churchFestivalName ?? ""}
          title={editing ? t("festivals.edit") : t("festivals.add")}
          label={t("festivals.name")}
          placeholder={t("festivals.namePlaceholder")}
          submitLabel={editing ? t("common.save") : t("festivals.add")}
          loading={addM.isPending || editM.isPending}
        />
      )}
      <ConfirmDialog
        open={delTarget !== null} onClose={() => setDelTarget(null)} onConfirm={handleDelete}
        title={t("festivals.delete")} description={t("festivals.deleteDesc", { name: delTarget?.churchFestivalName ?? "" })}
        confirmLabel={t("common.delete")} cancelLabel={t("common.cancel")}
        loading={delM.isPending} variant="danger"
      />
    </View>
  );
}