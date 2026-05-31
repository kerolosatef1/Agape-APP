import { api } from "@/shared/lib/axios/axios.instance";
import { IVolunteerActivity, IVolunteerActivityPayload } from "../types/volunteer-activity.types";

export const getAllVolunteerActivities = async (): Promise<IVolunteerActivity[]> => {
  const { data } = await api.get("/VolunteerActivity/volunteerActivities");
  return Array.isArray(data) ? data : [data].filter(Boolean);
};
export const addVolunteerActivity = async (payload: IVolunteerActivityPayload) => {
  const { data } = await api.post("/VolunteerActivity/addVolunteerActivity", payload);
  return data;
};
export const editVolunteerActivity = async (id: number, payload: IVolunteerActivityPayload) => {
  const { data } = await api.put(`/VolunteerActivity/editVolunteerActivity/${id}`, payload);
  return data;
};
export const deleteVolunteerActivity = async (id: number) => {
  const { data } = await api.delete(`/VolunteerActivity/deleteVolunteerActivity/${id}`);
  return data;
};