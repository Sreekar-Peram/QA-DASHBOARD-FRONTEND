export const queryKeys = {
  users: {
    all: ["users"] as const,
    list: (filters: Record<string, unknown>) =>
      [...queryKeys.users.all, "list", filters] as const,
    details: (id: string) => [...queryKeys.users.all, "detail", id] as const,
  },
  projects: {
    all: ["projects"] as const,
    list: (filters: Record<string, unknown>) =>
      [...queryKeys.projects.all, "list", filters] as const,
    details: (id: string) => [...queryKeys.projects.all, "detail", id] as const,
  },
  roles: {
    all: ["roles"] as const,
    list: (filters: Record<string, unknown>) =>
      [...queryKeys.roles.all, "list", filters] as const,
    details: (id: string) => [...queryKeys.roles.all, "detail", id] as const,
  },
  // Add other features here
};
