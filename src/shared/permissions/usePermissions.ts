import { useMemo } from "react";
import { useAppSelector } from "@/shared/lib/rtk/hooks";
import { PERMISSIONS, PermissionKey } from "./permissions.config";
import { ROLES } from "./roles";

export function usePermissions() {
  const userData = useAppSelector((state) => state.auth.userData);
  const userRoles: string[] = useMemo(() => userData?.roles || [], [userData]);

  const can = (permission: PermissionKey): boolean => {
    const allowedRoles = PERMISSIONS[permission] as readonly string[];
    return userRoles.some((role) => allowedRoles.includes(role));
  };

  const canAll = (permissions: PermissionKey[]): boolean =>
    permissions.every((p) => can(p));

  const canAny = (permissions: PermissionKey[]): boolean =>
    permissions.some((p) => can(p));

  const hasRole = (role: string): boolean => userRoles.includes(role);

  const isAdmin = (): boolean => hasRole(ROLES.ADMIN);

  return { userRoles, can, canAll, canAny, hasRole, isAdmin };
}