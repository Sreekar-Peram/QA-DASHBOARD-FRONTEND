import { useQuery } from "@tanstack/react-query";
import { http } from "@/shared/api/http";

export interface FormChoiceUser {
  id: string;
  email: string;
  firstName?: string;
  lastName?: string;
}

export interface FormChoiceProject {
  id: string;
  name: string;
}

export const useAdminFormChoices = (query = "", limit = 10) => {
  const usersChoicesQuery = useQuery({
    queryKey: ["admin-form-choices-users", query, limit],
    queryFn: async (): Promise<FormChoiceUser[]> => {
      const response = await http.get<{ users: FormChoiceUser[] }>(
        "/admin/form-choices/users",
        {
          params: { query, limit },
        },
      );
      return (response as any).users || [];
    },
    enabled: query.length >= 0, // Changed to 0 to allow initial fetch or show all if API supports it
  });

  const projectsChoicesQuery = useQuery({
    queryKey: ["admin-form-choices-projects", query, limit],
    queryFn: async (): Promise<FormChoiceProject[]> => {
      const response = await http.get<{ projects: FormChoiceProject[] }>(
        "/admin/form-choices/projects",
        {
          params: { query, limit },
        },
      );
      return (response as any).projects || [];
    },
    enabled: query.length >= 0,
  });

  return {
    usersChoicesQuery,
    projectsChoicesQuery,
  };
};
