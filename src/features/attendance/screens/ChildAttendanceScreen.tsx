import React, { useMemo } from "react";
import { View, Text, ScrollView, Pressable } from "react-native";
import { useTranslation } from "react-i18next";
import { useRouter, useLocalSearchParams } from "expo-router";
import { ArrowRight, Check, X, Calendar } from "lucide-react-native";
import { Card, CardContent, Loader } from "@/shared/components";
import { COLORS } from "@/shared/constants/colors";
import { useChildAttendance } from "../hooks/attendance.hooks";
import { useAllChildren } from "@/features/children/hooks/children.hooks";
import { useAllClasses } from "@/features/classes/hooks/classes.hooks";
import { Screen } from "@/shared/components";
export function ChildAttendanceScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const params = useLocalSearchParams<{ childId: string }>();
  const childId = Number(params.childId);

  const { data: records, isLoading } = useChildAttendance(childId);
  const { data: children } = useAllChildren();
  const { data: classes } = useAllClasses();

  const child = children?.find((c) => c.chiledId === childId);
  const classLabel = classes?.find((c) => c.classId === child?.classId)?.className || "—";

  // سجل واحد لكل تاريخ (الأحدث)، مرتّب تنازلي
  const uniqueByDate = useMemo(() => {
    if (!records) return [];
    const map = new Map<string, (typeof records)[0]>();
    [...records]
      .sort((a, b) => a.attendanceChiledId - b.attendanceChiledId)
      .forEach((r) => map.set(r.date, r));
    return Array.from(map.values()).sort(
      (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
    );
  }, [records]);

  const total = uniqueByDate.length;
  const present = uniqueByDate.filter((r) => r.attend).length;
  const absent = total - present;
  const rate = total > 0 ? Math.round((present / total) * 100) : 0;

  if (isLoading || !children) return <Loader />;
  if (!child) {
    return (
      <View className="flex-1 items-center justify-center bg-background">
        <Text className="text-gray-500">{t("attendance.childNotFound")}</Text>
      </View>
    );
  }

  const formatDate = (date: string) =>
    new Date(date).toLocaleDateString("ar-EG", {
      weekday: "short", month: "short", day: "numeric", year: "numeric",
    });

  return (
    <Screen>
      <ScrollView contentContainerClassName="p-5" showsVerticalScrollIndicator={false}>
        {/* رجوع */}
        <Pressable
          onPress={() => router.back()}
          className="mb-4 flex-row items-center gap-2 self-start"
        >
          <ArrowRight size={18} color={COLORS.primary} />
          <Text className="font-medium" style={{ color: COLORS.primary }}>
            {t("attendance.back")}
          </Text>
        </Pressable>

        {/* معلومات الطفل */}
        <Card>
          <CardContent>
            <Text className="text-2xl font-bold" style={{ color: COLORS.primary }}>
              {child.chiledName}
            </Text>
            <Text className="mt-1 text-gray-500">{classLabel}</Text>
          </CardContent>
        </Card>

        {/* إحصائيات */}
        <View className="mt-4 flex-row gap-3">
          <View className="flex-1 items-center rounded-xl bg-white p-3" style={{ borderWidth: 1, borderColor: COLORS.border }}>
            <Text className="text-2xl font-bold" style={{ color: COLORS.text }}>{total}</Text>
            <Text className="text-xs text-gray-500">{t("attendance.detail.total")}</Text>
          </View>
          <View className="flex-1 items-center rounded-xl bg-white p-3" style={{ borderWidth: 1, borderColor: COLORS.border }}>
            <Text className="text-2xl font-bold" style={{ color: COLORS.success }}>{present}</Text>
            <Text className="text-xs text-gray-500">{t("attendance.detail.present")}</Text>
          </View>
          <View className="flex-1 items-center rounded-xl bg-white p-3" style={{ borderWidth: 1, borderColor: COLORS.border }}>
            <Text className="text-2xl font-bold" style={{ color: COLORS.burgundy }}>{absent}</Text>
            <Text className="text-xs text-gray-500">{t("attendance.detail.absent")}</Text>
          </View>
          <View className="flex-1 items-center rounded-xl bg-white p-3" style={{ borderWidth: 1, borderColor: COLORS.border }}>
            <Text className="text-2xl font-bold" style={{ color: COLORS.primary }}>{rate}%</Text>
            <Text className="text-xs text-gray-500">{t("attendance.detail.rate")}</Text>
          </View>
        </View>

        {/* السجل */}
        <Text className="mb-3 mt-6 text-lg font-bold" style={{ color: COLORS.primary }}>
          {t("attendance.detail.history")}
        </Text>

        {uniqueByDate.length === 0 ? (
          <Text className="py-6 text-center text-gray-500">
            {t("attendance.detail.noRecords")}
          </Text>
        ) : (
          uniqueByDate.map((record) => (
            <View
              key={record.attendanceChiledId}
              className="mb-2 flex-row items-center justify-between rounded-xl bg-white p-3.5"
              style={{ borderWidth: 1, borderColor: COLORS.border }}
            >
              <View className="flex-row items-center gap-2">
                <Calendar size={16} color={COLORS.textMuted} />
                <Text className="text-sm font-medium text-gray-700">
                  {formatDate(record.date)}
                </Text>
              </View>
              <View
                className="flex-row items-center gap-1 rounded-full px-3 py-1"
                style={{
                  backgroundColor: record.attend ? "rgba(22,163,74,0.1)" : "rgba(139,26,58,0.1)",
                }}
              >
                {record.attend ? (
                  <Check size={12} color={COLORS.success} />
                ) : (
                  <X size={12} color={COLORS.burgundy} />
                )}
                <Text
                  className="text-xs font-medium"
                  style={{ color: record.attend ? COLORS.success : COLORS.burgundy }}
                >
                  {record.attend ? t("attendance.presentLabel") : t("attendance.absentLabel")}
                </Text>
              </View>
            </View>
          ))
        )}
      </ScrollView>
    </Screen>
  );
}