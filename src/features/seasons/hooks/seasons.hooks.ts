import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  getAllSeasons, getActivatedSeason,
  addSeason, editSeason, deleteSeason, activateSeason,
} from "../services/seasons.service";
import {
  IAddSeasonPayload, IEditSeasonPayload, IActivateSeasonPayload,
} from "../types/seasons.types";

export function useAllSeasons() {
  return useQuery({
    queryKey: ["seasons", "all"],
    queryFn: getAllSeasons,
    staleTime: 30 * 1000,
  });
}

export function useActivatedSeason() {
  return useQuery({
    queryKey: ["seasons", "active"],
    queryFn: getActivatedSeason,
    staleTime: 30 * 1000,
  });
}

export function useAddSeason() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: IAddSeasonPayload) => addSeason(payload),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["seasons"] }),
  });
}

export function useEditSeason() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id: number; payload: IEditSeasonPayload }) =>
      editSeason(id, payload),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["seasons"] }),
  });
}

export function useDeleteSeason() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => deleteSeason(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["seasons"] }),
  });
}

export function useActivateSeason() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: IActivateSeasonPayload) => activateSeason(payload),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["seasons"] }),
  });
}