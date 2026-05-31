import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { getAllNeedys, addNeedy, editNeedy, deleteNeedy } from "../services/needys.service";
import { INeedyPayload } from "../types/needys.types";

export const useAllNeedys = () =>
  useQuery({ queryKey: ["needys"], queryFn: getAllNeedys, staleTime: 30000 });

export function useAddNeedy() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (p: INeedyPayload) => addNeedy(p),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["needys"] }),
  });
}
export function useEditNeedy() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id: number; payload: INeedyPayload }) => editNeedy(id, payload),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["needys"] }),
  });
}
export function useDeleteNeedy() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => deleteNeedy(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["needys"] }),
  });
}