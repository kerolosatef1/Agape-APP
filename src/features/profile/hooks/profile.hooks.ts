import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  getUserProfile, changeUserName, changeUserEmail, editUserImage, deleteUserImage,
} from "../services/profile.service";

export const useUserProfile = () =>
  useQuery({ queryKey: ["userProfile"], queryFn: getUserProfile, staleTime: 5 * 60 * 1000 });

export function useChangeName() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (name: string) => changeUserName(name),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["userProfile"] }),
  });
}
export function useChangeEmail() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (email: string) => changeUserEmail(email),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["userProfile"] }),
  });
}
export function useEditUserImage() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (uri: string) => editUserImage(uri),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["userProfile"] }),
  });
}
export function useDeleteUserImage() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: () => deleteUserImage(),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["userProfile"] }),
  });
}