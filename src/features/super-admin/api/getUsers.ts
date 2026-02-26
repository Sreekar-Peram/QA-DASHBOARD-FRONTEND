import { useQuery } from "@tanstack/react-query";
// import { http } from '@/shared/api/http';
import { queryKeys } from "@/shared/lib/query-keys";

interface User {
  id: string;
  name: string;
  email: string;
  role: string;
  createdAt: string;
}

interface GetUsersParams {
  page?: number;
  limit?: number;
  search?: string;
  role?: string;
}

const getUsers = async (params: GetUsersParams): Promise<User[]> => {
  // In a real app, this would be an API call
  // return http.get('/users', { params });

  // Mocking response for now to allow local testing without backend
  console.log("Fetching users with params:", params);
  await new Promise((resolve) => setTimeout(resolve, 500));

  return Array.from({ length: 10 }).map((_, i) => ({
    id: `${i + 1}`,
    name: `User ${i + 1}`,
    email: `user${i + 1}@example.com`,
    role: i % 3 === 0 ? "Admin" : "User",
    createdAt: new Date().toISOString(),
  }));
};

export const useUsers = (params: GetUsersParams) => {
  return useQuery({
    queryKey: queryKeys.users.list(params as any),
    queryFn: () => getUsers(params),
  });
};
