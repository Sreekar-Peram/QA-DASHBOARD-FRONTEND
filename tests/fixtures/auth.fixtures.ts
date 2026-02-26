import type {
  AuthResponse,
  LoginCredentials,
} from "../../src/features/auth/auth.types";

export const mockValidLoginCredentials: LoginCredentials = {
  email: "test@example.com",
  password: "password123",
};

export const mockAuthResponse: AuthResponse = {
  user: {
    id: "123",
    email: "test@example.com",
    firstName: "Test",
    lastName: "User",
    isSuperadmin: false,
    roles: ["admin"],
  },
  accessToken: "mock-access-token",
  refreshToken: "mock-refresh-token",
  expiresIn: 3600,
  refreshExpiresIn: 86400,
  isSuperadmin: false,
  isAuthenticated: true,
} as AuthResponse;
