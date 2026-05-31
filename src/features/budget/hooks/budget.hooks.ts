import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  getAllBudgets, addBudget, editBudget, deleteBudget,
  getAllWithdraws, addWithdraw, editWithdraw, deleteWithdraw,
} from "../services/budget.service";
import {
  IAddBudgetPayload, IEditBudgetPayload,
  IAddWithdrawPayload, IEditWithdrawPayload,
} from "../types/budget.types";

// ═══ Add (إيرادات) ═══
export const useAllBudgets = () =>
  useQuery({ queryKey: ["budget", "all"], queryFn: getAllBudgets, staleTime: 30000 });

export function useAddBudget() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (p: IAddBudgetPayload) => addBudget(p),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["budget"] }),
  });
}
export function useEditBudget() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id: number; payload: IEditBudgetPayload }) => editBudget(id, payload),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["budget"] }),
  });
}
export function useDeleteBudget() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => deleteBudget(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["budget"] }),
  });
}

// ═══ Withdraw (مصروفات) ═══
export const useAllWithdraws = () =>
  useQuery({ queryKey: ["budget-withdraw", "all"], queryFn: getAllWithdraws, staleTime: 30000 });

export function useAddWithdraw() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (p: IAddWithdrawPayload) => addWithdraw(p),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["budget-withdraw"] }),
  });
}
export function useEditWithdraw() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id: number; payload: IEditWithdrawPayload }) => editWithdraw(id, payload),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["budget-withdraw"] }),
  });
}
export function useDeleteWithdraw() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => deleteWithdraw(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["budget-withdraw"] }),
  });
}