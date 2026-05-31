import React, { useState, useMemo } from "react";
import { View, Text, Pressable, ScrollView } from "react-native";
import { useTranslation } from "react-i18next";
import { Plus, Pencil, Trash2, CalendarDays, Users, UserCheck, Calendar } from "lucide-react-native";
import {
  Screen, PageTitle, Button, SearchInput, EmptyState, Loader,
  ConfirmDialog, Card, CardContent,
} from "@/shared/components";
import { COLORS } from "@/shared/constants/colors";
import { useToast } from "@/shared/hooks/useToast";
import { getErrorMessage } from "@/shared/lib/axios/axios.instance";
import { usePermissions } from "@/shared/permissions";
import { useAllMeetings, useAllMeetingUsers, useDeleteMeeting } from "../hooks/volunteer-meetings.hooks";
import { MeetingFormDialog } from "../components/MeetingFormDialog";
import { MeetingAttendanceDialog } from "../components/MeetingAttendanceDialog";
import { IVolunteerMeeting } from "../types/volunteer-meetings.types";

export function VolunteerMeetingsScreen() {
  const { t } = useTranslation();
  const toast = useToast();
  const { can } = usePermissions();
  const canManage = can("VOLUNTEER_MEETING_MANAGE");

  const { data: meetings, isLoading } = useAllMeetings();
  const { data: meetingUsers } = useAllMeetingUsers();
  const delM = useDeleteMeeting();

  const [search, setSearch] = useState("");
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<IVolunteerMeeting | null>(null);
  const [delTarget, setDelTarget] = useState<IVolunteerMeeting | null>(null);
  const [attendMeeting, setAttendMeeting] = useState<IVolunteerMeeting | null>(null);

  const usersByMeeting = useMemo(() => {
    const map = new Map<number, string[]>();
    meetingUsers?.forEach((mu) => {
      const list = map.get(mu.volunteerMeetingId) || [];
      list.push(mu.userId);
      map.set(mu.volunteerMeetingId, list);
    });
    return map;
  }, [meetingUsers]);

  const filtered = useMemo(() => {
    if (!meetings) return [];
    if (!search.trim()) return meetings;
    const term = search.toLowerCase();
    return meetings.filter((m) => m.description.toLowerCase().includes(term));
  }, [meetings, search]);

  const stats = useMemo(() => ({
    total: meetings?.length || 0,
    attendance: meetings?.reduce((s, m) => s + m.attendanceCount, 0) || 0,
    tracked: meetingUsers?.length || 0,
  }), [meetings, meetingUsers]);

  const handleDelete = async () => {
    if (!delTarget) return;
    try {
      await delM.mutateAsync(delTarget.volunteersMeetingId);
      toast.success(t("volunteerMeetings.toast.deleteSuccess"));
      setDelTarget(null);
    } catch (e) { toast.error(getErrorMessage(e)); }
  };

  if (isLoading) return <Loader />;

  return (
    <Screen>
      <View className="p-5 pb-0">
        <PageTitle
          title={t("volunteerMeetings.title")}
          description={t("volunteerMeetings.desc")}
          count={stats.total}
          action={
            canManage ? (
              <Button label={t("volunteerMeetings.addBtn")} size="sm" fullWidth={false}
                icon={<Plus size={16} color="#fff" />}
                onPress={() => { setEditing(null); setFormOpen(true); }} />
            ) : undefined
          }
        />

        {/* إحصائيات */}
        <View className="mt-4 flex-row gap-2">
          <Card className="flex-1">
            <CardContent>
              <CalendarDays size={18} color={COLORS.primary} />
              <Text className="mt-1 text-lg font-bold" style={{ color: COLORS.text }}>{stats.total}</Text>
              <Text className="text-[10px] text-gray-500">{t("volunteerMeetings.stats.total")}</Text>
            </CardContent>
          </Card>
          <Card className="flex-1">
            <CardContent>
              <Users size={18} color={COLORS.success} />
              <Text className="mt-1 text-lg font-bold" style={{ color: COLORS.text }}>{stats.attendance}</Text>
              <Text className="text-[10px] text-gray-500">{t("volunteerMeetings.stats.attendance")}</Text>
            </CardContent>
          </Card>
          <Card className="flex-1">
            <CardContent>
              <UserCheck size={18} color={COLORS.gold} />
              <Text className="mt-1 text-lg font-bold" style={{ color: COLORS.text }}>{stats.tracked}</Text>
              <Text className="text-[10px] text-gray-500">{t("volunteerMeetings.stats.tracked")}</Text>
            </CardContent>
          </Card>
        </View>

        <View className="mt-4">
          <SearchInput value={search} onChange={setSearch} placeholder={t("volunteerMeetings.searchPlaceholder")} />
        </View>
      </View>

      <ScrollView contentContainerClassName="p-5 pt-3" showsVerticalScrollIndicator={false}>
        {filtered.length === 0 ? (
          <EmptyState icon={<CalendarDays size={28} color={COLORS.primary} />} title={search ? t("common.noResults") : t("volunteerMeetings.empty")} />
        ) : (
          filtered.map((meeting) => {
            const tracked = usersByMeeting.get(meeting.volunteersMeetingId)?.length || 0;
            const date = meeting.date ? new Date(meeting.date).toLocaleDateString("ar-EG", { day: "numeric", month: "short", year: "numeric" }) : "—";
            return (
              <Card key={meeting.volunteersMeetingId} className="mb-3">
                <CardContent>
                  {/* الهيدر */}
                  <View className="flex-row items-start justify-between">
                    <View className="flex-row items-start gap-3 flex-1">
                      <View className="h-11 w-11 items-center justify-center rounded-xl" style={{ backgroundColor: "rgba(26,26,110,0.08)" }}>
                        <CalendarDays size={22} color={COLORS.primary} />
                      </View>
                      <View className="flex-1">
                        <Text className="text-base font-bold" style={{ color: COLORS.primary }} numberOfLines={2}>
                          {meeting.description}
                        </Text>
                        <View className="mt-1 flex-row items-center gap-1">
                          <Calendar size={10} color={COLORS.textMuted} />
                          <Text className="text-[10px] text-gray-400">{date}</Text>
                        </View>
                      </View>
                    </View>
                    {canManage && (
                      <View className="flex-row gap-1">
                        <Pressable onPress={() => { setEditing(meeting); setFormOpen(true); }} hitSlop={6} className="h-8 w-8 items-center justify-center rounded-lg active:bg-gray-100">
                          <Pencil size={14} color={COLORS.textSecondary} />
                        </Pressable>
                        <Pressable onPress={() => setDelTarget(meeting)} hitSlop={6} className="h-8 w-8 items-center justify-center rounded-lg active:bg-gray-100">
                          <Trash2 size={14} color={COLORS.burgundy} />
                        </Pressable>
                      </View>
                    )}
                  </View>

                  {/* أرقام + زر التتبّع */}
                  <View className="mt-3 flex-row items-center gap-2 border-t border-border pt-3">
                    <View className="flex-1 flex-row items-center gap-1.5 rounded-lg px-2.5 py-2" style={{ backgroundColor: "rgba(22,163,74,0.1)" }}>
                      <Users size={14} color={COLORS.success} />
                      <View>
                        <Text className="text-[9px] text-gray-500">{t("volunteerMeetings.card.attendance")}</Text>
                        <Text className="text-sm font-bold" style={{ color: COLORS.success }}>{meeting.attendanceCount}</Text>
                      </View>
                    </View>
                    <Pressable
                      onPress={() => setAttendMeeting(meeting)}
                      className="flex-1 flex-row items-center gap-1.5 rounded-lg px-2.5 py-2"
                      style={{ backgroundColor: "rgba(196,148,61,0.12)" }}
                    >
                      <UserCheck size={14} color={COLORS.gold} />
                      <View>
                        <Text className="text-[9px] text-gray-500">{t("volunteerMeetings.card.tracked")}</Text>
                        <Text className="text-sm font-bold" style={{ color: COLORS.gold }}>{tracked}</Text>
                      </View>
                    </Pressable>
                  </View>
                </CardContent>
              </Card>
            );
          })
        )}
      </ScrollView>

      {canManage && (
        <MeetingFormDialog open={formOpen} onClose={() => setFormOpen(false)} editing={editing} />
      )}
      <MeetingAttendanceDialog
        open={attendMeeting !== null}
        onClose={() => setAttendMeeting(null)}
        meeting={attendMeeting}
        attendedUserIds={attendMeeting ? (usersByMeeting.get(attendMeeting.volunteersMeetingId) || []) : []}
      />
      <ConfirmDialog
        open={delTarget !== null} onClose={() => setDelTarget(null)} onConfirm={handleDelete}
        title={t("volunteerMeetings.delete.title")} description={t("volunteerMeetings.delete.desc")}
        confirmLabel={t("common.delete")} cancelLabel={t("common.cancel")}
        loading={delM.isPending} variant="danger"
      />
    </Screen>
  );
}