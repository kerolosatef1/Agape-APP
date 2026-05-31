import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  getMyOrganization, editOrgName, editOrgImage, deleteOrgImage,
} from "../services/organization.service";
import { IEditOrgNamePayload } from "../types/organization.types";

export const useMyOrganization = () =>
  useQuery({ queryKey: ["organization", "my"], queryFn: getMyOrganization, staleTime: 60000 });

export function useEditOrgName() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (p: IEditOrgNamePayload) => editOrgName(p),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["organization", "my"] }),
  });
}

export function useEditOrgImage() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (image: { uri: string; name: string; type: string }) => editOrgImage(image),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["organization", "my"] }),
  });
}

export function useDeleteOrgImage() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: () => deleteOrgImage(),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["organization", "my"] }),
  });
}