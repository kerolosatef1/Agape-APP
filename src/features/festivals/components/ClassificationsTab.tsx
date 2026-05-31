import React, { useState, useMemo } from "react";
import { View, Text, Pressable } from "react-native";
import { useTranslation } from "react-i18next";
import { Plus, Pencil, Trash2, Tag } from "lucide-react-native";
import {
  Button, SearchInput, EmptyState, Loader, ConfirmDialog, Card, CardContent,
} from "@/shared/components";
import { COLORS } from "@/shared/constants/colors";
import { useToast } from "@/shared/hooks/useToast";
import { getErrorMessage } from "@/shared/lib/axios/axios.instance";
import { usePermissions } from "@/shared/permissions";
import {
  useClassifications, useAddClassification, useEditClassification, useDeleteClassification,
} from "../hooks/festivals.hooks";
import { SimpleNameDialog } from "./SimpleNameDialog";
import { IClassification } from "../types/festivals.types";

export function ClassificationsTab() {
  const { t } = useTranslation();
  const toast = useToast();
  const { can } = usePermissions();
  const canManage = can("CLASSIFICATION_MANAGE");

  const { data: items, isLoading } = useClassifications();
  const addM = useAddClassification();
  const editM = useEditClassification();
  const delM = useDeleteClassification();

  const [search, setSearch] = useState("");
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<IClassification | null>(null);
  const [delTarget, setDelTarget] = useState<IClassification | null>(null);

  const filtered = useMemo(
    () => items?.filter((c) => c.classificationName.toLowerCase().includes(search.toLowerCase())) || [],
    [items, search]
  );

  const handleSubmit = async (name: string) => {
    try {
      if (editing) {
        await editM.mutateAsync({ id: editing.classificationFestivalFamilyId, payload: { classificationName: name } });
        toast.success(t("festivals.toast.editSuccess"));
      } else {
        await addM.mutateAsync({ classificationName: name });
        toast.success(t("festivals.toast.addSuccess"));
      }
      setFormOpen(false);
    } catch (e) { toast.error(getErrorMessage(e)); }
  };

  const handleDelete = async () => {
    if (!delTarget) return;
    try {
      await delM.mutateAsync(delTarget.classificationFestivalFamilyId);
      toast.success(t("festivals.toast.deleteSuccess"));
      setDelTarget(null);
    } catch (e) { toast.error(getErrorMessage(e)); }
  };

  if (isLoading) return <Loader />;

  return (
    <View>
      <View className="mb-4 flex-row items-center gap-2">
        <View className="flex-1">
          <SearchInput value={search} onChange={setSearch} placeholder={t("classifications.search")} />
        </View>
        {canManage && (
          <Button label="" size="md" fullWidth={false} icon={<Plus size={18} color="#fff" />} onPress={() => { setEditing(null); setFormOpen(true); }} />
        )}
      </View>

      {filtered.length === 0 ? (
        <EmptyState icon={<Tag size={28} color={COLORS.primary} />} title={t("classifications.empty")} />
      ) : (
        filtered.map((c) => (
          <Card key={c.classificationFestivalFamilyId} className="mb-3">
            <CardContent>
              <View className="flex-row items-center justify-between">
                <View className="flex-row items-center gap-3">
                  <View className="h-11 w-11 items-center justify-center rounded-xl" style={{ backgroundColor: "rgba(26,26,110,0.08)" }}>
                    <Tag size={22} color={COLORS.primary} />
                  </View>
                  <Text className="text-base font-bold" style={{ color: COLORS.primary }}>
                    {c.classificationName}
                  </Text>
                </View>
                {canManage && (
                  <View className="flex-row gap-1">
                    <Pressable onPress={() => { setEditing(c); setFormOpen(true); }} hitSlop={6} className="h-8 w-8 items-center justify-center rounded-lg active:bg-gray-100">
                      <Pencil size={14} color={COLORS.textSecondary} />
                    </Pressable>
                    <Pressable onPress={() => setDelTarget(c)} hitSlop={6} className="h-8 w-8 items-center justify-center rounded-lg active:bg-gray-100">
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
          initialName={editing?.classificationName ?? ""}
          title={editing ? t("classifications.edit") : t("classifications.add")}
          label={t("classifications.name")}
          placeholder={t("classifications.namePlaceholder")}
          submitLabel={editing ? t("common.save") : t("classifications.add")}
          loading={addM.isPending || editM.isPending}
        />
      )}
      <ConfirmDialog
        open={delTarget !== null} onClose={() => setDelTarget(null)} onConfirm={handleDelete}
        title={t("classifications.delete")} description={t("classifications.deleteDesc", { name: delTarget?.classificationName ?? "" })}
        confirmLabel={t("common.delete")} cancelLabel={t("common.cancel")}
        loading={delM.isPending} variant="danger"
      />
    </View>
  );
}