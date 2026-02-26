import { http, HttpResponse } from "msw";

export const handlers = [
  // Auth handlers will be defined dynamically in tests mostly,
  // but we can have a default one here if needed.
  http.post("*/auth/login", async () => {
    // Default happy path or minimal response
    return HttpResponse.json({
      accessToken: "mock-access-token",
      refreshToken: "mock-refresh-token",
      expiresIn: 3600,
      refreshExpiresIn: 7200,
      isSuperadmin: false,
      user: {
        id: "1",
        email: "test@example.com",
        firstName: "Test",
        lastName: "User",
        isSuperadmin: false,
        roles: ["user"],
      },
    });
  }),
];
