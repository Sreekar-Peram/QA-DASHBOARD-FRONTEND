import { useAuthStore } from "@/store/useAuthStore";
import { useQuery } from "@tanstack/react-query";
import { http } from "@/shared/api/http";

export interface ProjectPermission {
  userId: string;
  projectId: string;
  isAdmin: boolean;
  canManage: boolean;
  isRead: boolean;
  isCreate: boolean;
  isUpdate: boolean;
  isDelete: boolean;
}

export interface ProjectWithPermissions {
  id: string;
  projectId: string;
  projectName: string;
  projectDescription: string | null;
  isActive: boolean;
  projectPermissions: ProjectPermission[];
}

export const useProjectPermissions = (projectId?: string) => {
  const { user } = useAuthStore();

  // Fetch projects to get permissions for the current user
  const projectsQuery = useQuery({
    queryKey: ["my-projects"],
    queryFn: async (): Promise<ProjectWithPermissions[]> => {
      const response = await http.get<{ projects: ProjectWithPermissions[] }>(
        "/projects",
      );
      return (response as any).projects || [];
    },
  });

  const getPermissionsForProject = (pid: string) => {
    if (user?.isSuperadmin) {
      return {
        isAdmin: true,
        canManage: true,
        isRead: true,
        isCreate: true,
        isUpdate: true,
        isDelete: true,
      };
    }

    const project = projectsQuery.data?.find(
      (p) => p.projectId === pid || p.id === pid,
    );
    if (!project) return null;

    // Non-superadmins only get their own permissions in the array
    return project.projectPermissions[0] || null;
  };

  const currentPermissions = projectId
    ? getPermissionsForProject(projectId)
    : null;

  const can = (action: "read" | "create" | "update" | "delete" | "manage") => {
    if (user?.isSuperadmin) return true;
    if (!currentPermissions) return false;
    if (currentPermissions.isAdmin) return true;
    if (currentPermissions.canManage) return true; // canManage acts as fallback for all per role-explained.md

    switch (action) {
      case "read":
        return currentPermissions.isRead;
      case "create":
        return currentPermissions.isCreate;
      case "update":
        return currentPermissions.isUpdate;
      case "delete":
        return currentPermissions.isDelete;
      case "manage":
        return currentPermissions.canManage;
      default:
        return false;
    }
  };

  return {
    projects: projectsQuery.data,
    isLoading: projectsQuery.isLoading,
    currentPermissions,
    can,
    getPermissionsForProject,
  };
};
