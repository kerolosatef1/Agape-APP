import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { getAllReceives, addReceive, editReceive, deleteReceive } from "../services/receive.service";
import { IReceivePayload } from "../types/receive.types";

export const useAllReceives = () =>
  useQuery({ queryKey: ["receive", "all"], queryFn: getAllReceives, staleTime: 30000 });

export function useAddReceive() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (p: IReceivePayload) => addReceive(p),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["receive"] }),
  });
}
export function useEditReceive() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id: number; payload: IReceivePayload }) => editReceive(id, payload),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["receive"] }),
  });
}
export function useDeleteReceive() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => deleteReceive(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["receive"] }),
  });
}