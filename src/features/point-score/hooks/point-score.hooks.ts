import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  getAllPointScores, getActivatedPointScore,
  addPointScore, editPointScore, deletePointScore, activatePointScore,
} from "../services/point-score.service";
import { IPointScorePayload } from "../types/point-score.types";

export const usePointScores = () =>
  useQuery({ queryKey: ["pointScores"], queryFn: getAllPointScores, staleTime: 30000 });

export const useActivatedPointScore = () =>
  useQuery({ queryKey: ["pointScores", "active"], queryFn: getActivatedPointScore, staleTime: 30000 });

export function useAddPointScore() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: IPointScorePayload) => addPointScore(payload),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["pointScores"] }),
  });
}

export function useEditPointScore() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id: number; payload: IPointScorePayload }) =>
      editPointScore(id, payload),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["pointScores"] }),
  });
}

export function useDeletePointScore() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => deletePointScore(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["pointScores"] }),
  });
}

export function useActivatePointScore() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => activatePointScore(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["pointScores"] }),
  });
}