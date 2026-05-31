import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  getAllTasks, addTask, editTask, deleteTask,
  getAllTaskUsers, addTaskUser, deleteTaskUser,
} from "../services/tasks.service";
import { ITaskPayload, ITaskUserPayload } from "../types/tasks.types";

export const useAllTasks = () =>
  useQuery({ queryKey: ["tasks"], queryFn: getAllTasks, staleTime: 30000 });
export const useAllTaskUsers = () =>
  useQuery({ queryKey: ["taskUsers"], queryFn: getAllTaskUsers, staleTime: 30000 });

export function useAddTask() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (p: ITaskPayload) => addTask(p),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["tasks"] }),
  });
}
export function useEditTask() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id: number; payload: ITaskPayload }) => editTask(id, payload),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["tasks"] }),
  });
}
export function useDeleteTask() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => deleteTask(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["tasks"] });
      qc.invalidateQueries({ queryKey: ["taskUsers"] });
    },
  });
}
export function useAddTaskUser() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (p: ITaskUserPayload) => addTaskUser(p),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["taskUsers"] }),
  });
}
export function useDeleteTaskUser() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (p: ITaskUserPayload) => deleteTaskUser(p),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["taskUsers"] }),
  });
}