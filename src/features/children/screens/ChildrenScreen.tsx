import React, { useState, useMemo } from "react";
import { View, ScrollView } from "react-native";
import { useTranslation } from "react-i18next";
import { Plus, Baby } from "lucide-react-native";
import {
  PageTitle, Button, SearchInput, Pagination, EmptyState, Loader, ConfirmDialog,
} from "@/shared/components";
import { COLORS } from "@/shared/constants/colors";
import { useToast } from "@/shared/hooks/useToast";
import { getErrorMessage } from "@/shared/lib/axios/axios.instance";
import { usePermissions } from "@/shared/permissions";
import { useAllChildren, useDeleteChild } from "../hooks/children.hooks";
import { useAllClasses } from "@/features/classes/hooks/classes.hooks";
import { ChildCard } from "../components/ChildCard";
import { ChildFormDialog } from "../components/ChildFormDialog";
import { IChild } from "../types/children.types";
import { Screen } from "@/shared/components";
const PAGE_SIZE = 20;
type GenderFilter = "all" | "boys" | "girls" | "needy";

export function ChildrenScreen() {
  const { t } = useTranslation();
  const toast = useToast();
  const { can } = usePermissions();
  const canManage = can("CHILDREN_MANAGE");

  const { data: children, isLoading } = useAllChildren();
  const { data: classes } = useAllClasses();
  const deleteChild = useDeleteChild();

  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<GenderFilter>("all");
  const [page, setPage] = useState(1);
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<IChild | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<IChild | null>(null);

  const filtered = useMemo(() => {
    if (!children) return [];
    let result = children;
    if (search.trim()) {
      const term = search.trim().toLowerCase();
      result = result.filter((c) => c.chiledName.toLowerCase().includes(term));
    }
    if (filter === "boys") result = result.filter((c) => c.gender === true);
    else if (filter === "girls") result = result.filter((c) => c.gender === false);
    else if (filter === "needy") result = result.filter((c) => c.typeNeedy === true);
    return result;
  }, [children, search, filter]);

  const totalPages = Math.ceil(filtered.length / PAGE_SIZE);
  const paginated = useMemo(
    () => filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE),
    [filtered, page]
  );

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await deleteChild.mutateAsync(deleteTarget.chiledId);
      toast.success(t("children.toast.deleteSuccess"));
      setDeleteTarget(null);
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  };

  const filterTabs: { key: GenderFilter; label: string }[] = [
    { key: "all", label: t("children.filterAll") },
    { key: "boys", label: t("children.filterBoys") },
    { key: "girls", label: t("children.filterGirls") },
    { key: "needy", label: t("children.filterNeedy") },
  ];

  if (isLoading) return <Loader />;

  return (
    <Screen>
      <ScrollView contentContainerClassName="p-5" showsVerticalScrollIndicator={false}>
        <PageTitle
          title={t("children.title")}
          description={t("children.desc")}
          count={filtered.length}
          action={
            canManage ? (
              <Button
                label={t("children.addBtn")}
                size="sm"
                fullWidth={false}
                icon={<Plus size={16} color="#fff" />}
                onPress={() => { setEditing(null); setFormOpen(true); }}
              />
            ) : undefined
          }
        />

        {/* Search */}
        <View className="mt-4">
          <SearchInput
            value={search}
            onChange={(v) => { setSearch(v); setPage(1); }}
            placeholder={t("children.searchPlaceholder")}
          />
        </View>

        {/* Filter tabs */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ gap: 8, paddingVertical: 12 }}
        >
          {filterTabs.map((tab) => {
            const active = filter === tab.key;
            return (
              <Button
                key={tab.key}
                label={tab.label}
                size="sm"
                fullWidth={false}
                variant={active ? "primary" : "outline"}
                onPress={() => { setFilter(tab.key); setPage(1); }}
              />
            );
          })}
        </ScrollView>

        {/* List */}
        {paginated.length === 0 ? (
          <EmptyState
            icon={<Baby size={28} color={COLORS.primary} />}
            title={search || filter !== "all" ? t("common.noResults") : t("children.empty")}
          />
        ) : (
          <View className="mt-1">
            {paginated.map((child) => (
              <ChildCard
                key={child.chiledId}
                child={child}
                classes={classes || []}
                onEdit={(c) => { setEditing(c); setFormOpen(true); }}
                onDelete={(c) => setDeleteTarget(c)}
              />
            ))}
          </View>
        )}

        <Pagination currentPage={page} totalPages={totalPages} onPageChange={setPage} />
      </ScrollView>

      {/* Dialogs */}
      {canManage && (
        <ChildFormDialog
          open={formOpen}
          onClose={() => setFormOpen(false)}
          editing={editing}
        />
      )}

      <ConfirmDialog
        open={deleteTarget !== null}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        title={t("children.delete.title")}
        description={t("children.delete.desc", { name: deleteTarget?.chiledName ?? "" })}
        confirmLabel={t("children.delete.confirm")}
        cancelLabel={t("children.delete.cancel")}
        loading={deleteChild.isPending}
        variant="danger"
      />
    </Screen>
  );
}