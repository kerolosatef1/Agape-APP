import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  getAllCantines, addCantine, returnCantine, editCantine, deleteCantine,
} from "../services/cantine.service";
import { ICantinePayload } from "../types/cantine.types";

export const useAllCantines = () =>
  useQuery({ queryKey: ["cantine"], queryFn: getAllCantines, staleTime: 30000 });

// يبطّل cache المقصف + المخزن (لإن البيع بيغيّر الكمية)
function invalidateBoth(qc: ReturnType<typeof useQueryClient>) {
  qc.invalidateQueries({ queryKey: ["cantine"] });
  qc.invalidateQueries({ queryKey: ["stock"] });
}

export function useAddCantine() {
  const qc = useQueryClient();
  return useMutation({ mutationFn: (p: ICantinePayload) => addCantine(p), onSuccess: () => invalidateBoth(qc) });
}
export function useReturnCantine() {
  const qc = useQueryClient();
  return useMutation({ mutationFn: (p: ICantinePayload) => returnCantine(p), onSuccess: () => invalidateBoth(qc) });
}
export function useEditCantine() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id: number; payload: ICantinePayload }) => editCantine(id, payload),
    onSuccess: () => invalidateBoth(qc),
  });
}
export function useDeleteCantine() {
  const qc = useQueryClient();
  return useMutation({ mutationFn: (id: number) => deleteCantine(id), onSuccess: () => invalidateBoth(qc) });
}