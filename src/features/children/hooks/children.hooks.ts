import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  getAllChildren,
  getChildById,
  addChild,
  editChild,
  deleteChild,
} from "../services/children.service";
import { IAddChildPayload, IEditChildPayload } from "../types/children.types";

export function useAllChildren() {
  return useQuery({
    queryKey: ["children", "all"],
    queryFn: getAllChildren,
    staleTime: 30 * 1000,
  });
}

export function useChildById(id: number | null) {
  return useQuery({
    queryKey: ["children", "single", id],
    queryFn: () => getChildById(id!),
    enabled: id !== null,
    staleTime: 30 * 1000,
  });
}

export function useAddChild() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: IAddChildPayload) => addChild(payload),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["children"] }),
  });
}

export function useEditChild() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id: number; payload: IEditChildPayload }) =>
      editChild(id, payload),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["children"] }),
  });
}

export function useDeleteChild() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => deleteChild(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["children"] }),
  });
}