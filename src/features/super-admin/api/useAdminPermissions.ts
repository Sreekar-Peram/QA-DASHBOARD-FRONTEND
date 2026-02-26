import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { http } from "@/shared/api/http";
import type {
  AdminPermission,
  UpsertPermissionDTO,
} from "../super-admin.types";

export const useAdminPermissions = () => {
  const queryClient = useQueryClient();

  const permissionsQuery = useQuery({
    queryKey: ["admin-permissions"],
    queryFn: async (): Promise<AdminPermission[]> => {
      const response = await http.get<{ permissions: AdminPermission[] }>(
        "/admin/permissions",
      );
      return (response as any).permissions || [];
    },
  });

  const upsertPermissionMutation = useMutation({
    mutationFn: (data: UpsertPermissionDTO) =>
      http.post<AdminPermission>("/admin/permissions", data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-permissions"] });
    },
  });

  return {
    permissionsQuery,
    upsertPermissionMutation,
  };
};
