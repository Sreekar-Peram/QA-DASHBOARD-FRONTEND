import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { http } from "@/shared/api/http";
import type { AdminProject, CreateProjectDTO } from "../super-admin.types";

export const useAdminProjects = () => {
  const queryClient = useQueryClient();

  const projectsQuery = useQuery({
    queryKey: ["admin-projects"],
    queryFn: async (): Promise<AdminProject[]> => {
      const response = await http.get<{ projects: AdminProject[] }>(
        "/admin/projects",
      );
      return (response as any).projects || [];
    },
  });

  const createProjectMutation = useMutation({
    mutationFn: (data: CreateProjectDTO) =>
      http.post<AdminProject>("/admin/projects", data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-projects"] });
    },
  });

  const deleteProjectMutation = useMutation({
    mutationFn: (projectId: string) =>
      http.delete(`/admin/projects/${projectId}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-projects"] });
    },
  });

  return {
    projectsQuery,
    createProjectMutation,
    deleteProjectMutation,
  };
};
