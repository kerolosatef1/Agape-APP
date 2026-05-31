import React, { useState } from "react";
import { View, ScrollView } from "react-native";
import { useTranslation } from "react-i18next";
import { Plus, BookOpen } from "lucide-react-native";
import {
  PageTitle, Button, EmptyState, Loader, ConfirmDialog,
} from "../../../shared/components";
import { COLORS } from "../../../shared/constants/colors";
import { useToast } from "../../../shared/hooks/useToast";
import { getErrorMessage } from "../../../shared/lib/axios/axios.instance";
import { usePermissions } from "../../../shared/permissions";
import { useAllClasses, useClassUsers, useDeleteClass } from "../hooks/classes.hooks";
import { ClassCard } from "../components/ClassCard";
import { ClassFormDialog } from "../components/ClassFormDialog";
import { AddClassUserDialog } from "../components/AddClassUserDialog";
import { IClass } from "../types/classes.types";
import { Screen } from "@/shared/components";
export function ClassesScreen() {
  const { t } = useTranslation();
  const toast = useToast();
  const { can } = usePermissions();
  const canManageClasses = can("CLASSES_MANAGE");
  const canManageUsers = can("CLASS_USERS_MANAGE");

  const { data: classes, isLoading } = useAllClasses();
  const { data: allClassUsers } = useClassUsers();
  const deleteClass = useDeleteClass();

  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<IClass | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<IClass | null>(null);
  const [addUserClassId, setAddUserClassId] = useState<number | null>(null);

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await deleteClass.mutateAsync(deleteTarget.classId);
      toast.success(t("classes.toast.deleteSuccess"));
      setDeleteTarget(null);
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  };

  if (isLoading) return <Loader />;

  return (
    <Screen>
      <ScrollView
        className="flex-1"
        contentContainerClassName="p-5"
        showsVerticalScrollIndicator={false}
      >
        <PageTitle
          title={t("classes.title")}
          description={t("classes.desc")}
          count={classes?.length}
          action={
            canManageClasses ? (
              <Button
                label={t("classes.addBtn")}
                size="sm"
                fullWidth={false}
                icon={<Plus size={16} color="#fff" />}
                onPress={() => {
                  setEditing(null);
                  setFormOpen(true);
                }}
              />
            ) : undefined
          }
        />

        <View className="mt-5">
          {!classes || classes.length === 0 ? (
            <EmptyState
              icon={<BookOpen size={28} color={COLORS.primary} />}
              title={t("classes.empty")}
            />
          ) : (
            classes.map((cls) => (
              <ClassCard
                key={cls.classId}
                classData={cls}
                classUsers={(allClassUsers || []).filter(
                  (u) => u.classId === cls.classId
                )}
                canManageClass={canManageClasses}
                canManageUsers={canManageUsers}
                onEdit={(c) => {
                  setEditing(c);
                  setFormOpen(true);
                }}
                onDelete={(c) => setDeleteTarget(c)}
                onAddUser={(id) => setAddUserClassId(id)}
              />
            ))
          )}
        </View>
      </ScrollView>

      {/* Dialogs */}
      {canManageClasses && (
        <ClassFormDialog
          open={formOpen}
          onClose={() => setFormOpen(false)}
          editing={editing}
        />
      )}

      {canManageUsers && (
        <AddClassUserDialog
          open={addUserClassId !== null}
          onClose={() => setAddUserClassId(null)}
          classId={addUserClassId}
        />
      )}

      <ConfirmDialog
        open={deleteTarget !== null}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        title={t("classes.delete.title")}
        description={t("classes.delete.desc", { name: deleteTarget?.className ?? "" })}
        confirmLabel={t("classes.delete.confirm")}
        cancelLabel={t("classes.delete.cancel")}
        loading={deleteClass.isPending}
        variant="danger"
      />
    </Screen>
  );
}