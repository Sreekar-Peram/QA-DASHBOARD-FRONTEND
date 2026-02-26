import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { http } from "@/shared/api/http";
import type {
  AdminUser,
  CreateUserDTO,
  UpdateUserDTO,
} from "../super-admin.types";

export const useAdminUsers = () => {
  const queryClient = useQueryClient();

  const usersQuery = useQuery({
    queryKey: ["admin-users"],
    queryFn: async (): Promise<AdminUser[]> => {
      const response = await http.get<{ users: AdminUser[] }>("/admin/users");
      // Assuming the API guide's "Success 200: { users: [...] }" format
      return (response as any).users || [];
    },
  });

  const createUserMutation = useMutation({
    mutationFn: (data: CreateUserDTO) =>
      http.post<AdminUser>("/admin/users", data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-users"] });
    },
  });

  const updateUserMutation = useMutation({
    mutationFn: ({ userId, data }: { userId: string; data: UpdateUserDTO }) =>
      http.patch<AdminUser>(`/admin/users/${userId}`, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-users"] });
    },
  });

  const deleteUserMutation = useMutation({
    mutationFn: (userId: string) => http.delete(`/admin/users/${userId}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-users"] });
    },
  });

  return {
    usersQuery,
    createUserMutation,
    updateUserMutation,
    deleteUserMutation,
  };
};
