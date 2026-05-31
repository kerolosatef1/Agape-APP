import React, { useState } from "react";
import { View, ScrollView } from "react-native";
import { useTranslation } from "react-i18next";
import { UserCheck, Users as UsersIcon } from "lucide-react-native";
import {
  Screen, PageTitle, Button, EmptyState, Loader, ConfirmDialog,
} from "@/shared/components";
import { COLORS } from "@/shared/constants/colors";
import { useToast } from "@/shared/hooks/useToast";
import { getErrorMessage } from "@/shared/lib/axios/axios.instance";
import { usePendingUsers, useApprovedUsers, useRemoveApproval } from "../hooks/user.hooks";
import { PendingUserCard } from "../components/PendingUserCard";
import { ApprovedUserCard } from "../components/ApprovedUserCard";
import { IManagedUser } from "../types/users.types";

type Tab = "pending" | "approved";

export function UsersScreen() {
  const { t } = useTranslation();
  const toast = useToast();
  const [tab, setTab] = useState<Tab>("pending");
  const [removeTarget, setRemoveTarget] = useState<IManagedUser | null>(null);

  const { data: pending, isLoading: pendingLoading } = usePendingUsers();
  const { data: approved, isLoading: approvedLoading } = useApprovedUsers();
  const removeApproval = useRemoveApproval();

  const handleRemoveApproval = async () => {
    if (!removeTarget) return;
    try {
      await removeApproval.mutateAsync(removeTarget.id);
      toast.success(t("users.toast.removeSuccess"));
      setRemoveTarget(null);
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  };

  const isLoading = tab === "pending" ? pendingLoading : approvedLoading;

  return (
    <Screen>
      <View className="p-5 pb-0">
        <PageTitle
          title={t("users.title")}
          description={t("users.desc")}
          count={tab === "pending" ? pending?.length : approved?.length}
        />

        {/* Tabs */}
        <View className="mt-4 flex-row gap-2">
          <Button
            label={t("users.tabPending")}
            size="sm"
            variant={tab === "pending" ? "primary" : "outline"}
            onPress={() => setTab("pending")}
            className="flex-1"
          />
          <Button
            label={t("users.tabApproved")}
            size="sm"
            variant={tab === "approved" ? "primary" : "outline"}
            onPress={() => setTab("approved")}
            className="flex-1"
          />
        </View>
      </View>

      <ScrollView contentContainerClassName="p-5" showsVerticalScrollIndicator={false}>
        {isLoading ? (
          <Loader />
        ) : tab === "pending" ? (
          !pending || pending.length === 0 ? (
            <EmptyState
              icon={<UserCheck size={28} color={COLORS.success} />}
              title={t("users.noPending")}
            />
          ) : (
            pending.map((user) => <PendingUserCard key={user.id} user={user} />)
          )
        ) : !approved || approved.length === 0 ? (
          <EmptyState
            icon={<UsersIcon size={28} color={COLORS.primary} />}
            title={t("users.noApproved")}
          />
        ) : (
          approved.map((user) => (
            <ApprovedUserCard
              key={user.id}
              user={user}
              onRemoveApproval={setRemoveTarget}
            />
          ))
        )}
      </ScrollView>

      <ConfirmDialog
        open={removeTarget !== null}
        onClose={() => setRemoveTarget(null)}
        onConfirm={handleRemoveApproval}
        title={t("users.removeDialog.title")}
        description={t("users.removeDialog.desc", { name: removeTarget?.name ?? "" })}
        confirmLabel={t("users.removeDialog.confirm")}
        cancelLabel={t("users.removeDialog.cancel")}
        loading={removeApproval.isPending}
        variant="danger"
      />
    </Screen>
  );
}