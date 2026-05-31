import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  getAllStocks, addStock, editStock, deleteStock, increaseStock, decreaseStock,
} from "../services/stock.service";
import { IStockPayload } from "../types/stock.types";

export const useAllStocks = () =>
  useQuery({ queryKey: ["stock"], queryFn: getAllStocks, staleTime: 30000 });

export function useAddStock() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (p: IStockPayload) => addStock(p),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["stock"] }),
  });
}
export function useEditStock() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id: number; payload: IStockPayload }) => editStock(id, payload),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["stock"] }),
  });
}
export function useDeleteStock() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => deleteStock(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["stock"] }),
  });
}
export function useIncreaseStock() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, amount }: { id: number; amount: number }) => increaseStock(id, amount),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["stock"] }),
  });
}
export function useDecreaseStock() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, amount }: { id: number; amount: number }) => decreaseStock(id, amount),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["stock"] }),
  });
}