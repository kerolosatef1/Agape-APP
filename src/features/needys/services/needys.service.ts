import { api } from "@/shared/lib/axios/axios.instance";
import { INeedy, INeedyPayload } from "../types/needys.types";

// GET /Needy_s/needy's  (الـ apostrophe جزء من المسار)
export const getAllNeedys = async (): Promise<INeedy[]> => {
  const { data } = await api.get("/Needy_s/needy's");
  return Array.isArray(data) ? data : [data].filter(Boolean);
};

// POST /Needy_s/addNeedy
export const addNeedy = async (payload: INeedyPayload) => {
  const { data } = await api.post("/Needy_s/addNeedy", payload);
  return data;
};

// PUT /Needy_s/editNeedy/:id
export const editNeedy = async (id: number, payload: INeedyPayload) => {
  const { data } = await api.put(`/Needy_s/editNeedy/${id}`, payload);
  return data;
};

// DELETE /Needy_s/deleteNeedy?id=
export const deleteNeedy = async (id: number) => {
  const { data } = await api.delete(`/Needy_s/deleteNeedy?id=${id}`);
  return data;
};