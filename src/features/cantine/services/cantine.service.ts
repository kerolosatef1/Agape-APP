import { api } from "@/shared/lib/axios/axios.instance";
import { ICantine, ICantinePayload } from "../types/cantine.types";

export const getAllCantines = async (): Promise<ICantine[]> => {
  const { data } = await api.get("/Cantine/cantines");
  return Array.isArray(data) ? data : [data].filter(Boolean);
};
export const addCantine = async (payload: ICantinePayload) => {
  const { data } = await api.post("/Cantine/addCantine", payload);
  return data;
};
export const returnCantine = async (payload: ICantinePayload) => {
  const { data } = await api.post("/Cantine/returnCantine", payload);
  return data;
};
export const editCantine = async (id: number, payload: ICantinePayload) => {
  const { data } = await api.put(`/Cantine/editCantine/${id}`, payload);
  return data;
};
export const deleteCantine = async (id: number) => {
  const { data } = await api.delete(`/Cantine/deleteCantine/${id}`);
  return data;
};