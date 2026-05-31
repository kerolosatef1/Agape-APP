import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  getAllAttendance,
  getAttendanceByChildId,
  addBulkAttendance,
} from "../services/attendance.service";
import { IAddAttendancePayload } from "../types/attendance.types";

export function useAllAttendance() {
  return useQuery({
    queryKey: ["attendance", "all"],
    queryFn: getAllAttendance,
    staleTime: 30 * 1000,
  });
}

export function useChildAttendance(chiledId: number | null) {
  return useQuery({
    queryKey: ["attendance", "child", chiledId],
    queryFn: () => getAttendanceByChildId(chiledId!),
    enabled: chiledId !== null,
    staleTime: 30 * 1000,
  });
}

// حفظ مجمّع
export function useSaveBulkAttendance() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (items: IAddAttendancePayload[]) => addBulkAttendance(items),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["attendance"] }),
  });
}