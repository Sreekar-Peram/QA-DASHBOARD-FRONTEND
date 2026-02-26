import { useMutation } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { http } from "../../../shared/api/http";
import { useAuthStore } from "../../../store/useAuthStore";
import type { AuthResponse, LoginCredentials } from "../auth.types";

const login = async (credentials: LoginCredentials): Promise<AuthResponse> => {
  const response = await http.post<AuthResponse>("/auth/login", credentials);
  return response as unknown as AuthResponse; // http interceptor returns response.data directly
};

export const useLoginMutation = () => {
  const navigate = useNavigate();
  const setAuth = useAuthStore((state) => state.setAuth);

  return useMutation({
    mutationFn: login,
    onSuccess: (data) => {
      setAuth(data);
      if (data.isSuperadmin) {
        navigate("/super-admin/users");
      } else {
        navigate("/projects");
      }
    },
  });
};
