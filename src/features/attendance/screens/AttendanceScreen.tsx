import React, { useState, useMemo } from "react";
import { View, Text, Pressable, ScrollView } from "react-native";
import { useTranslation } from "react-i18next";
import { useRouter } from "expo-router";
import { Check, X, Save, CheckCheck, Users } from "lucide-react-native";
import {
  PageTitle, SearchInput, Button, EmptyState, Loader,
} from "@/shared/components";
import { COLORS } from "@/shared/constants/colors";
import { useToast } from "@/shared/hooks/useToast";
import { getErrorMessage } from "@/shared/lib/axios/axios.instance";
import { usePermissions } from "@/shared/permissions";
import { useAllChildren } from "@/features/children/hooks/children.hooks";
import { useAllClasses } from "@/features/classes/hooks/classes.hooks";
import { useAllAttendance, useSaveBulkAttendance } from "../hooks/attendance.hooks";
import { Screen } from "@/shared/components";
export function AttendanceScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const toast = useToast();
  const { can } = usePermissions();
  const canMark = can("ATTENDANCE_MARK");

  const { data: children, isLoading } = useAllChildren();
  const { data: classes } = useAllClasses();
  const { data: existing } = useAllAttendance();
  const saveBulk = useSaveBulkAttendance();

  const [search, setSearch] = useState("");
  const [classFilter, setClassFilter] = useState<number | "all">("all");
  const [attendanceMap, setAttendanceMap] = useState<Record<number, boolean>>({});

  // الأطفال بعد الفلترة
  const filtered = useMemo(() => {
    if (!children) return [];
    let result = children;
    if (search.trim()) {
      const term = search.trim().toLowerCase();
      result = result.filter((c) => c.chiledName.toLowerCase().includes(term));
    }
    if (classFilter !== "all") {
      result = result.filter((c) => c.classId === classFilter);
    }
    return result;
  }, [children, search, classFilter]);

  // حالة الحضور لطفل: من التعديلات المؤقتة أولاً، وإلا آخر سجل
  const getStatus = (chiledId: number): boolean | null => {
    if (attendanceMap[chiledId] !== undefined) return attendanceMap[chiledId];
    const records = existing?.filter((a) => a.chiledId === chiledId) || [];
    if (records.length > 0) return records[records.length - 1].attend;
    return null;
  };

  const setStatus = (chiledId: number, attend: boolean) => {
    setAttendanceMap((prev) => ({ ...prev, [chiledId]: attend }));
  };

  const markAll = (attend: boolean) => {
    const newMap = { ...attendanceMap };
    filtered.forEach((c) => { newMap[c.chiledId] = attend; });
    setAttendanceMap(newMap);
  };

  const handleSave = async () => {
    const items = Object.entries(attendanceMap).map(([id, attend]) => ({
      chiledId: Number(id),
      attend,
    }));
    if (items.length === 0) {
      toast.error(t("attendance.noChanges"));
      return;
    }
    try {
      const res = await saveBulk.mutateAsync(items);
      if (res.failed === 0) {
        toast.success(t("attendance.savedAll", { count: res.succeeded }));
      } else {
        toast.success(t("attendance.savedPartial", { ok: res.succeeded, fail: res.failed }));
      }
      setAttendanceMap({});
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  };

  // إحصائيات
  const present = filtered.filter((c) => getStatus(c.chiledId) === true).length;
  const absent = filtered.filter((c) => getStatus(c.chiledId) === false).length;
  const changes = Object.keys(attendanceMap).length;

  if (isLoading) return <Loader />;

  return (
    <Screen>
      <ScrollView contentContainerClassName="p-5 pb-28" showsVerticalScrollIndicator={false}>
        <PageTitle title={t("attendance.title")} description={t("attendance.desc")} />

        {/* إحصائيات سريعة */}
        <View className="mt-4 flex-row gap-3">
          <View className="flex-1 rounded-xl bg-white p-3" style={{ borderWidth: 1, borderColor: COLORS.border }}>
            <Text className="text-xs text-gray-500">{t("attendance.present")}</Text>
            <Text className="text-2xl font-bold" style={{ color: COLORS.success }}>{present}</Text>
          </View>
          <View className="flex-1 rounded-xl bg-white p-3" style={{ borderWidth: 1, borderColor: COLORS.border }}>
            <Text className="text-xs text-gray-500">{t("attendance.absent")}</Text>
            <Text className="text-2xl font-bold" style={{ color: COLORS.burgundy }}>{absent}</Text>
          </View>
          <View className="flex-1 rounded-xl bg-white p-3" style={{ borderWidth: 1, borderColor: COLORS.border }}>
            <Text className="text-xs text-gray-500">{t("attendance.total")}</Text>
            <Text className="text-2xl font-bold" style={{ color: COLORS.primary }}>{filtered.length}</Text>
          </View>
        </View>

        {/* بحث */}
        <View className="mt-4">
          <SearchInput value={search} onChange={setSearch} placeholder={t("attendance.searchPlaceholder")} />
        </View>

        {/* فلتر الفصول */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8, paddingVertical: 12 }}>
          <Button
            label={t("attendance.allClasses")}
            size="sm" fullWidth={false}
            variant={classFilter === "all" ? "primary" : "outline"}
            onPress={() => setClassFilter("all")}
          />
          {classes?.map((cls) => (
            <Button
              key={cls.classId}
              label={cls.className}
              size="sm" fullWidth={false}
              variant={classFilter === cls.classId ? "primary" : "outline"}
              onPress={() => setClassFilter(cls.classId)}
            />
          ))}
        </ScrollView>

        {/* أزرار سريعة */}
        {canMark && filtered.length > 0 && (
          <View className="mb-3 flex-row gap-2">
            <Button
              label={t("attendance.markAllPresent")}
              size="sm" variant="outline"
              icon={<CheckCheck size={15} color={COLORS.primary} />}
              onPress={() => markAll(true)}
              className="flex-1"
            />
            <Button
              label={t("attendance.markAllAbsent")}
              size="sm" variant="outline"
              onPress={() => markAll(false)}
              className="flex-1"
            />
          </View>
        )}

        {/* قائمة الأطفال */}
        {filtered.length === 0 ? (
          <EmptyState
            icon={<Users size={28} color={COLORS.primary} />}
            title={search ? t("common.noResults") : t("attendance.empty")}
          />
        ) : (
          filtered.map((child) => {
            const status = getStatus(child.chiledId);
            const classLabel = classes?.find((c) => c.classId === child.classId)?.className || "—";
            return (
              <View
                key={child.chiledId}
                className="mb-2 flex-row items-center rounded-xl bg-white p-3"
                style={{ borderWidth: 1, borderColor: COLORS.border }}
              >
                <Pressable
                  className="flex-1"
                  onPress={() => router.push(`/attendance/${child.chiledId}`)}
                >
                  <Text className="text-base font-medium" style={{ color: COLORS.text }}>
                    {child.chiledName}
                  </Text>
                  <Text className="text-xs text-gray-500">{classLabel}</Text>
                </Pressable>

                {canMark ? (
                  <View className="flex-row gap-2">
                    <Pressable
                      onPress={() => setStatus(child.chiledId, true)}
                      className="h-9 w-9 items-center justify-center rounded-lg border"
                      style={{
                        backgroundColor: status === true ? COLORS.success : "#fff",
                        borderColor: status === true ? COLORS.success : COLORS.border,
                      }}
                    >
                      <Check size={16} color={status === true ? "#fff" : COLORS.textMuted} />
                    </Pressable>
                    <Pressable
                      onPress={() => setStatus(child.chiledId, false)}
                      className="h-9 w-9 items-center justify-center rounded-lg border"
                      style={{
                        backgroundColor: status === false ? COLORS.gold : "#fff",
                        borderColor: status === false ? COLORS.gold : COLORS.border,
                      }}
                    >
                      <X size={16} color={status === false ? "#fff" : COLORS.textMuted} />
                    </Pressable>
                  </View>
                ) : (
                  <View
                    className="rounded-full px-3 py-1"
                    style={{
                      backgroundColor:
                        status === true ? "rgba(22,163,74,0.1)"
                        : status === false ? "rgba(139,26,58,0.1)"
                        : "rgba(0,0,0,0.05)",
                    }}
                  >
                    <Text
                      className="text-xs font-medium"
                      style={{
                        color: status === true ? COLORS.success
                          : status === false ? COLORS.burgundy
                          : COLORS.textMuted,
                      }}
                    >
                      {status === true ? t("attendance.presentLabel")
                        : status === false ? t("attendance.absentLabel")
                        : t("attendance.notMarked")}
                    </Text>
                  </View>
                )}
              </View>
            );
          })
        )}
      </ScrollView>

      {/* زر الحفظ العائم */}
      {canMark && changes > 0 && (
        <View className="absolute bottom-5 left-5 right-5">
          <Button
            label={`${t("attendance.saveAll")} (${changes})`}
            onPress={handleSave}
            loading={saveBulk.isPending}
            size="lg"
            icon={<Save size={18} color="#fff" />}
          />
        </View>
      )}
    </Screen>
  );
}