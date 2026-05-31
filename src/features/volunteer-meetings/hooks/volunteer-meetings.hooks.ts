import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  getAllMeetings, addMeeting, editMeeting, deleteMeeting,
  getAllMeetingUsers, addMeetingUser, deleteMeetingUser,
} from "../services/volunteer-meetings.service";
import { IVolunteerMeetingPayload, IVolunteerMeetingUserPayload } from "../types/volunteer-meetings.types";

export const useAllMeetings = () =>
  useQuery({ queryKey: ["volunteerMeetings"], queryFn: getAllMeetings, staleTime: 30000 });
export const useAllMeetingUsers = () =>
  useQuery({ queryKey: ["volunteerMeetingUsers"], queryFn: getAllMeetingUsers, staleTime: 30000 });

export function useAddMeeting() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (p: IVolunteerMeetingPayload) => addMeeting(p),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["volunteerMeetings"] }),
  });
}
export function useEditMeeting() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id: number; payload: IVolunteerMeetingPayload }) => editMeeting(id, payload),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["volunteerMeetings"] }),
  });
}
export function useDeleteMeeting() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => deleteMeeting(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["volunteerMeetings"] });
      qc.invalidateQueries({ queryKey: ["volunteerMeetingUsers"] });
    },
  });
}
export function useAddMeetingUser() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (p: IVolunteerMeetingUserPayload) => addMeetingUser(p),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["volunteerMeetingUsers"] }),
  });
}
export function useDeleteMeetingUser() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (p: IVolunteerMeetingUserPayload) => deleteMeetingUser(p),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["volunteerMeetingUsers"] }),
  });
}