import { api } from "@/shared/lib/axios/axios.instance";
import {
  IVolunteerMeeting, IVolunteerMeetingPayload,
  IVolunteerMeetingUser, IVolunteerMeetingUserPayload,
} from "../types/volunteer-meetings.types";

// ═══ Meetings ═══
export const getAllMeetings = async (): Promise<IVolunteerMeeting[]> => {
  const { data } = await api.get("/VolunteersMeeting/volunteersMeetings");
  return Array.isArray(data) ? data : [data].filter(Boolean);
};
export const addMeeting = async (payload: IVolunteerMeetingPayload) => {
  const { data } = await api.post("/VolunteersMeeting/addVolunteersMeeting", payload);
  return data;
};
export const editMeeting = async (id: number, payload: IVolunteerMeetingPayload) => {
  const { data } = await api.put(`/VolunteersMeeting/updateVolunteersMeeting/${id}`, payload);
  return data;
};
export const deleteMeeting = async (id: number) => {
  const { data } = await api.delete(`/VolunteersMeeting/deleteVolunteersMeeting/${id}`);
  return data;
};

// ═══ Meeting Users ═══
export const getAllMeetingUsers = async (): Promise<IVolunteerMeetingUser[]> => {
  const { data } = await api.get("/VolunteersMeetingUser/volunteersMeetingUsers");
  return Array.isArray(data) ? data : [data].filter(Boolean);
};
export const addMeetingUser = async (payload: IVolunteerMeetingUserPayload) => {
  const { data } = await api.post("/VolunteersMeetingUser/addVolunteersMeetingUser", payload);
  return data;
};
export const deleteMeetingUser = async (payload: IVolunteerMeetingUserPayload) => {
  const { data } = await api.delete("/VolunteersMeetingUser/deleteVolunteersMeetingUser", { data: payload });
  return data;
};