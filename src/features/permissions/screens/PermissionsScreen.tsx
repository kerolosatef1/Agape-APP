import React, { useState, useMemo } from "react";
import { View, Text, ScrollView } from "react-native";
import { useTranslation } from "react-i18next";
import { Shield } from "lucide-react-native";
import {
  Screen, PageTitle, SearchInput, EmptyState, Loader, ConfirmDialog, Card, CardContent,
} from "@/shared/components";
import { COLORS } from "@/shared/constants/colors";
import { useToast } from "@/shared/hooks/useToast";
import { getErrorMessage } from "@/shared/lib/axios/axios.instance";
import {
  useApprovedUsers, useAvailableRoles, useRemoveApproval,
} from "@/features/users/hooks/user.hooks";
import { UserPermissionCard } from "../components/UserPermissionCard";
import { IManagedUser } from "@/features/users/types/users.types";

export function PermissionsScreen() {
  const { t } = useTranslation();
  const toast = useToast();
  const { data: users, isLoading } = useApprovedUsers();
  const { data: availableRoles } = useAvailableRoles();
  const removeApproval = useRemoveApproval();

  const [search, setSearch] = useState("");
  const [removeTarget, setRemoveTarget] = useState<IManagedUser | null>(null);

  const filtered = useMemo(() => {
    if (!users) return [];
    if (!search.trim()) return users;
    const term = search.toLowerCase();
    return users.filter(
      (u) => u.name.toLowerCase().includes(term) || u.userName.toLowerCase().includes(term)
    );
  }, [users, search]);

  const handleRemoveApproval = async () => {
    if (!removeTarget) return;
    try {
      await removeApproval.mutateAsync(removeTarget.id);
      toast.success(t("permissions.toast.removeSuccess"));
      setRemoveTarget(null);
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  };

  if (isLoading) return <Loader />;

  return (
    <Screen>
      <ScrollView contentContainerClassName="p-5" showsVerticalScrollIndicator={false}>
        <PageTitle
          title={t("permissions.title")}
          description={t("permissions.desc")}
          count={filtered.length}
        />

        {/* بانر معلومات */}
        <Card className="mt-4">
          <CardContent>
            <View className="flex-row items-center gap-3">
              <View
                className="h-11 w-11 items-center justify-center rounded-xl"
                style={{ backgroundColor: "rgba(26,26,110,0.1)" }}
              >
                <Shield size={22} color={COLORS.primary} />
              </View>
              <View className="flex-1">
                <Text className="font-bold" style={{ color: COLORS.primary }}>
                  {t("permissions.infoBanner.title")}
                </Text>
                <Text className="text-xs text-gray-500">
                  {t("permissions.infoBanner.desc")}
                </Text>
              </View>
            </View>
          </CardContent>
        </Card>

        <View className="mt-4">
          <SearchInput value={search} onChange={setSearch} placeholder={t("permissions.searchPlaceholder")} />
        </View>

        <View className="mt-4">
          {filtered.length === 0 ? (
            <EmptyState
              icon={<Shield size={28} color={COLORS.primary} />}
              title={search ? t("common.noResults") : t("permissions.noUsers")}
            />
          ) : (
            filtered.map((user) => (
              <UserPermissionCard
                key={user.id}
                user={user}
                availableRoles={availableRoles || []}
                onRemoveApproval={setRemoveTarget}
              />
            ))
          )}
        </View>
      </ScrollView>

      <ConfirmDialog
        open={removeTarget !== null}
        onClose={() => setRemoveTarget(null)}
        onConfirm={handleRemoveApproval}
        title={t("permissions.removeDialog.title")}
        description={t("permissions.removeDialog.desc", { name: removeTarget?.name ?? "" })}
        confirmLabel={t("permissions.removeDialog.confirm")}
        cancelLabel={t("permissions.removeDialog.cancel")}
        loading={removeApproval.isPending}
        variant="danger"
      />
    </Screen>
  );
}