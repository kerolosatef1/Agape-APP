import { useQuery } from "@tanstack/react-query";
import { queryKeys } from "../../../shared/lib/query/queryClient";
import { membersService } from "../services/members.service";

export const useMembers = () => {
  return useQuery({
    queryKey: queryKeys.members.all,
    queryFn: membersService.getAll,
  });
};

export const useMember = (id: string) => {
  return useQuery({
    queryKey: queryKeys.members.byId(id),
    queryFn: () => membersService.getById(id),
    enabled: !!id,
  });
};
