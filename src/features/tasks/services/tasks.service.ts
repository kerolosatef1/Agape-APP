import { api } from "@/shared/lib/axios/axios.instance";
import { ITask, ITaskPayload, ITaskUser, ITaskUserPayload } from "../types/tasks.types";

// ═══ Tasks ═══
export const getAllTasks = async (): Promise<ITask[]> => {
  const { data } = await api.get("/Task/tasks");
  return Array.isArray(data) ? data : [data].filter(Boolean);
};
export const addTask = async (payload: ITaskPayload) => {
  const { data } = await api.post("/Task/addTask", payload);
  return data;
};
export const editTask = async (id: number, payload: ITaskPayload) => {
  const { data } = await api.put(`/Task/editTask/${id}`, payload);
  return data;
};
export const deleteTask = async (id: number) => {
  const { data } = await api.delete(`/Task/deleteTask/${id}`);
  return data;
};

// ═══ Task Users ═══
export const getAllTaskUsers = async (): Promise<ITaskUser[]> => {
  const { data } = await api.get("/TaskUser/taskUsers");
  return Array.isArray(data) ? data : [data].filter(Boolean);
};
export const addTaskUser = async (payload: ITaskUserPayload) => {
  const { data } = await api.post("/TaskUser/addTaskUser", payload);
  return data;
};
export const deleteTaskUser = async (payload: ITaskUserPayload) => {
  const { data } = await api.delete("/TaskUser/deleteTaskUser", { data: payload });
  return data;
};