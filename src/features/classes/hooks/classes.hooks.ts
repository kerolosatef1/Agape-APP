import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  getAllClasses,
  getClassUsers,
  addClass,
  updateClass,
  deleteClass,
  addClassUser,
  deleteClassUser,
} from "../services/classes.service";
import {
  IAddClassPayload,
  IUpdateClassPayload,
  IAddClassUserPayload,
  IDeleteClassUserPayload,
} from "../types/classes.types";

// ═══════════ Queries ═══════════

export function useAllClasses() {
  return useQuery({
    queryKey: ["classes", "all"],
    queryFn: getAllClasses,
    staleTime: 30 * 1000,
  });
}

export function useClassUsers() {
  return useQuery({
    queryKey: ["classes", "users"],
    queryFn: getClassUsers,
    staleTime: 30 * 1000,
  });
}

// ═══════════ Mutations ═══════════

export function useAddClass() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: IAddClassPayload) => addClass(payload),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["classes"] }),
  });
}

export function useUpdateClass() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id: number; payload: IUpdateClassPayload }) =>
      updateClass(id, payload),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["classes"] }),
  });
}

export function useDeleteClass() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => deleteClass(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["classes"] }),
  });
}

export function useAddClassUser() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: IAddClassUserPayload) => addClassUser(payload),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["classes"] }),
  });
}

export function useDeleteClassUser() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: IDeleteClassUserPayload) => deleteClassUser(payload),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["classes"] }),
  });
}