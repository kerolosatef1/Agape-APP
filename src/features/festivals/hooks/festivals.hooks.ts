import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  getAllFestivals, addFestival, editFestival, deleteFestival,
  getAllClassifications, addClassification, editClassification, deleteClassification,
  getAllFamilies, addFamily, editFamily, deleteFamily, editWinStatus,
  getAllFestivalUsers, addFestivalUser, editFestivalUser, deleteFestivalUser,
} from "../services/festivals.service";
import { IAddFestivalPayload, IAddClassificationPayload, IAddFamilyPayload } from "../types/festivals.types";

// ═══ Queries ═══
export const useFestivals = () =>
  useQuery({ queryKey: ["festivals"], queryFn: getAllFestivals, staleTime: 30000 });
export const useClassifications = () =>
  useQuery({ queryKey: ["classifications"], queryFn: getAllClassifications, staleTime: 30000 });
export const useFamilies = () =>
  useQuery({ queryKey: ["families"], queryFn: getAllFamilies, staleTime: 30000 });
export const useFestivalUsers = () =>
  useQuery({ queryKey: ["festivalUsers"], queryFn: getAllFestivalUsers, staleTime: 30000 });

// ═══ Festival mutations ═══
export function useAddFestival() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (p: IAddFestivalPayload) => addFestival(p),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["festivals"] }),
  });
}
export function useEditFestival() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id: number; payload: IAddFestivalPayload }) => editFestival(id, payload),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["festivals"] }),
  });
}
export function useDeleteFestival() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => deleteFestival(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["festivals"] }),
  });
}

// ═══ Classification mutations ═══
export function useAddClassification() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (p: IAddClassificationPayload) => addClassification(p),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["classifications"] }),
  });
}
export function useEditClassification() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id: number; payload: IAddClassificationPayload }) => editClassification(id, payload),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["classifications"] }),
  });
}
export function useDeleteClassification() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => deleteClassification(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["classifications"] }),
  });
}

// ═══ Family mutations ═══
export function useAddFamily() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (p: IAddFamilyPayload) => addFamily(p),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["families"] }),
  });
}
export function useEditFamily() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id: number; payload: IAddFamilyPayload }) => editFamily(id, payload),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["families"] }),
  });
}
export function useDeleteFamily() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => deleteFamily(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["families"] }),
  });
}
export function useToggleWin() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, current }: { id: number; current: number }) =>
      editWinStatus(id, current === 1 ? 0 : 1),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["families"] }),
  });
}

// ═══ Festival User mutations ═══
export function useAddFestivalUser() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (p: { festivalFamilyId: number; userId: string }) => addFestivalUser(p),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["festivalUsers"] }),
  });
}
export function useEditFestivalUser() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (p: { festivalFamilyId: number; userId: string; isLead: boolean }) => editFestivalUser(p),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["festivalUsers"] }),
  });
}
export function useDeleteFestivalUser() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (p: { festivalFamilyId: number; userId: string }) => deleteFestivalUser(p),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["festivalUsers"] }),
  });
}