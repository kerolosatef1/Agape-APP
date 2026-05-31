import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  getApprovedUsers, getPendingUsers, getAvailableRoles,
  approveUser, removeApproval, addRoleToUser, removeRoleFromUser,
} from "../services/users.service";
import { usePermissions } from "@/shared/permissions";
import { IAddRolePayload, IRemoveRolePayload } from "../types/users.types";

interface UseUsersOptions {
  enabled?: boolean;
}

export const useApprovedUsers = (options?: UseUsersOptions) => {
  const { can } = usePermissions();
  const canFetch =
    can("USERS_VIEW") || can("CLASS_USERS_MANAGE") || can("FAMILY_USERS_MANAGE");
  return useQuery({
    queryKey: ["users", "approved"],
    queryFn: getApprovedUsers,
    enabled: options?.enabled !== false && canFetch,
  });
};

export const usePendingUsers = (options?: UseUsersOptions) => {
  const { can } = usePermissions();
  const canFetch = can("USERS_VIEW");
  return useQuery({
    queryKey: ["users", "pending"],
    queryFn: getPendingUsers,
    enabled: options?.enabled !== false && canFetch,
  });
};

export const useAvailableRoles = () => {
  const { can } = usePermissions();
  const canFetch = can("USERS_VIEW") || can("USERS_ROLES_MANAGE");
  return useQuery({
    queryKey: ["users", "roles"],
    queryFn: getAvailableRoles,
    enabled: canFetch,
  });
};

// ═══ Mutations ═══

export function useApproveUser() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (userId: string) => approveUser(userId),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["users"] }),
  });
}

export function useRemoveApproval() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (userId: string) => removeApproval(userId),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["users"] }),
  });
}

export function useAddRole() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: IAddRolePayload) => addRoleToUser(payload),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["users"] }),
  });
}

export function useRemoveRole() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: IRemoveRolePayload) => removeRoleFromUser(payload),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["users"] }),
  });
}