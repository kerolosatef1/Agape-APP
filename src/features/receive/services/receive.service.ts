import { api } from "@/shared/lib/axios/axios.instance";
import { IReceive, IReceivePayload } from "../types/receive.types";

// GET /Recieve/allRecievs
export const getAllReceives = async (): Promise<IReceive[]> => {
  const { data } = await api.get("/Recieve/allRecievs");
  return data;
};

// POST /Recieve/addRecieve
export const addReceive = async (payload: IReceivePayload) => {
  const { data } = await api.post("/Recieve/addRecieve", payload);
  return data;
};

// PUT /Recieve/editRecieve/:id
export const editReceive = async (id: number, payload: IReceivePayload) => {
  const { data } = await api.put(`/Recieve/editRecieve/${id}`, payload);
  return data;
};

// DELETE /Recieve/delete/:id
export const deleteReceive = async (id: number) => {
  const { data } = await api.delete(`/Recieve/delete/${id}`);
  return data;
};