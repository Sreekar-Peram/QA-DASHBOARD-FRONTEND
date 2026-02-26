import { http as mswHttp, HttpResponse } from "msw";
import { server } from "../../../src/mocks/server";
import { useAuthStore } from "../../../src/store/useAuthStore";
import { http } from "../../../src/shared/api/http";
import { QueryClient } from "@tanstack/react-query";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: false,
    },
  },
});

describe("Token Lifecycle and Interceptor", () => {
  beforeEach(() => {
    useAuthStore.getState().logout();
    queryClient.clear();
  });

  it("should store access and refresh tokens after successful login", async () => {
    const mockAuthResponse = {
      accessToken: "initial-access-token",
      refreshToken: "initial-refresh-token",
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
    };

    server.use(
      mswHttp.post("*/auth/login", () => {
        return HttpResponse.json(mockAuthResponse);
      }),
    );

    // Perform login
    const response = await http.post("/auth/login", {
      email: "test@example.com",
      password: "password123",
    });
    useAuthStore.getState().setAuth(response as any);

    const state = useAuthStore.getState();
    expect(state.accessToken).toBe("initial-access-token");
    expect(state.refreshToken).toBe("initial-refresh-token");
    expect(state.isAuthenticated).toBe(true);
  });

  it("should include the access token in request headers", async () => {
    useAuthStore.getState().setAuth({
      accessToken: "manual-token",
      refreshToken: "refresh-token",
      expiresIn: 3600,
      refreshExpiresIn: 7200,
      isSuperadmin: false,
      user: {
        id: "1",
        email: "t@e.com",
        firstName: "T",
        lastName: "U",
        isSuperadmin: false,
        roles: [],
      },
    });

    let capturedHeader = "";
    server.use(
      mswHttp.get("*/protected-resource", ({ request }) => {
        capturedHeader = request.headers.get("Authorization") || "";
        return HttpResponse.json({ data: "success" });
      }),
    );

    await http.get("/protected-resource");
    expect(capturedHeader).toBe("Bearer manual-token");
  });

  it("should automatically refresh token on 401 and retry original request", async () => {
    // Initial setup with an "expired" token
    useAuthStore.getState().setAuth({
      accessToken: "expired-token",
      refreshToken: "valid-refresh-token",
      expiresIn: 3600,
      refreshExpiresIn: 7200,
      isSuperadmin: false,
      user: {
        id: "1",
        email: "t@e.com",
        firstName: "T",
        lastName: "U",
        isSuperadmin: false,
        roles: [],
      },
    });

    const newTokens = {
      accessToken: "new-access-token",
      refreshToken: "new-refresh-token",
      expiresIn: 3600,
      refreshExpiresIn: 7200,
      isSuperadmin: false,
      user: {
        id: "1",
        email: "t@e.com",
        firstName: "T",
        lastName: "U",
        isSuperadmin: false,
        roles: [],
      },
    };

    let protectedCallCount = 0;
    let refreshCallCount = 0;

    server.use(
      // First call fails with 401, second call (retry) succeeds
      mswHttp.get("*/protected-resource", ({ request }) => {
        protectedCallCount++;
        if (request.headers.get("Authorization") === "Bearer expired-token") {
          return new HttpResponse(null, { status: 401 });
        }
        if (
          request.headers.get("Authorization") === "Bearer new-access-token"
        ) {
          return HttpResponse.json({ data: "success after refresh" });
        }
        return new HttpResponse(null, { status: 403 });
      }),
      // Mock the refresh endpoint
      mswHttp.post("*/auth/refresh", async ({ request }) => {
        refreshCallCount++;
        const body = (await request.json()) as any;
        if (body.refreshToken === "valid-refresh-token") {
          return HttpResponse.json(newTokens);
        }
        return new HttpResponse(null, { status: 400 });
      }),
    );

    const result = await http.get("/protected-resource");

    expect(result).toEqual({ data: "success after refresh" });
    expect(protectedCallCount).toBe(2); // One failed, one retried
    expect(refreshCallCount).toBe(1);

    const state = useAuthStore.getState();
    expect(state.accessToken).toBe("new-access-token");
    expect(state.refreshToken).toBe("new-refresh-token");
  });

  it("should queue concurrent requests and retry them all after successful refresh", async () => {
    useAuthStore.getState().setAuth({
      accessToken: "expired-token",
      refreshToken: "valid-refresh-token",
      expiresIn: 3600,
      refreshExpiresIn: 7200,
      isSuperadmin: false,
      user: {
        id: "1",
        email: "t@e.com",
        firstName: "T",
        lastName: "U",
        isSuperadmin: false,
        roles: [],
      },
    });

    let refreshCallCount = 0;
    const protectedCalls: string[] = [];

    server.use(
      mswHttp.get("*/resource-*", ({ request }) => {
        const auth = request.headers.get("Authorization");
        if (auth === "Bearer expired-token") {
          return new HttpResponse(null, { status: 401 });
        }
        if (auth === "Bearer new-access-token") {
          protectedCalls.push(request.url);
          return HttpResponse.json({ data: "success" });
        }
        return new HttpResponse(null, { status: 403 });
      }),
      mswHttp.post("*/auth/refresh", async () => {
        refreshCallCount++;
        // Simulate network delay to ensure queuing happens
        await new Promise((resolve) => setTimeout(resolve, 50));
        return HttpResponse.json({
          accessToken: "new-access-token",
          refreshToken: "new-refresh-token",
          expiresIn: 3600,
          refreshExpiresIn: 7200,
          isSuperadmin: false,
          user: {
            id: "1",
            email: "t@e.com",
            firstName: "T",
            lastName: "U",
            isSuperadmin: false,
            roles: [],
          },
        });
      }),
    );

    // Fire multiple requests concurrently
    const results = await Promise.all([
      http.get("/resource-1"),
      http.get("/resource-2"),
      http.get("/resource-3"),
    ]);

    expect(results).toHaveLength(3);
    expect(refreshCallCount).toBe(1); // Only ONE refresh call should be made

    // Use a more robust check for array items containing strings
    expect(protectedCalls.some((url) => url.includes("resource-1"))).toBe(true);
    expect(protectedCalls.some((url) => url.includes("resource-2"))).toBe(true);
    expect(protectedCalls.some((url) => url.includes("resource-3"))).toBe(true);
  });
});
