import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  getAllVolunteerActivities, addVolunteerActivity, editVolunteerActivity, deleteVolunteerActivity,
} from "../services/volunteer-activity.service";
import { IVolunteerActivityPayload } from "../types/volunteer-activity.types";

export const useAllVolunteerActivities = () =>
  useQuery({ queryKey: ["volunteerActivities"], queryFn: getAllVolunteerActivities, staleTime: 30000 });

export function useAddVolunteerActivity() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (p: IVolunteerActivityPayload) => addVolunteerActivity(p),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["volunteerActivities"] }),
  });
}
export function useEditVolunteerActivity() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id: number; payload: IVolunteerActivityPayload }) => editVolunteerActivity(id, payload),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["volunteerActivities"] }),
  });
}
export function useDeleteVolunteerActivity() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => deleteVolunteerActivity(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["volunteerActivities"] }),
  });
}