import { render, screen } from "../../utils/test-utils";
import { useAuthStore } from "../../../src/store/useAuthStore";
import { AppLayout } from "../../../src/app/layouts/AppLayout";
import { superAdminLoader } from "../../../src/app/guards/authLoader";

describe("SuperAdmin Access Control", () => {
  beforeEach(() => {
    useAuthStore.getState().logout();
  });

  it("should NOT show super-admin links to regular users", () => {
    useAuthStore.getState().setAuth({
      accessToken: "token",
      refreshToken: "refresh",
      expiresIn: 3600,
      refreshExpiresIn: 7200,
      isSuperadmin: false,
      user: {
        id: "1",
        email: "user@example.com",
        firstName: "Regular",
        lastName: "User",
        isSuperadmin: false,
        roles: ["user"],
      },
    });

    render(<AppLayout />);

    expect(screen.queryByText(/Platform Admin/i)).not.toBeInTheDocument();
    expect(
      screen.queryByRole("link", { name: /^Users$/i }),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole("link", { name: /^Projects$/i }),
    ).not.toBeInTheDocument();
  });

  it("should SHOW super-admin links to superadmins", () => {
    useAuthStore.getState().setAuth({
      accessToken: "token",
      refreshToken: "refresh",
      expiresIn: 3600,
      refreshExpiresIn: 7200,
      isSuperadmin: true,
      user: {
        id: "1",
        email: "admin@example.com",
        firstName: "Super",
        lastName: "Admin",
        isSuperadmin: true,
        roles: ["admin"],
      },
    });

    render(<AppLayout />);

    expect(screen.getByText(/Platform Admin/i)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /^Users$/i })).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: /^Projects$/i }),
    ).toBeInTheDocument();
  });

  it("superAdminLoader should redirect non-superadmins", async () => {
    useAuthStore.getState().setAuth({
      accessToken: "token",
      refreshToken: "refresh",
      expiresIn: 3600,
      refreshExpiresIn: 7200,
      isSuperadmin: false,
      user: {
        id: "1",
        email: "user@example.com",
        firstName: "Regular",
        lastName: "User",
        isSuperadmin: false,
        roles: ["user"],
      },
    });

    const result = superAdminLoader();
    expect(result).toBeInstanceOf(Response);
    expect((result as Response).status).toBe(302);
  });

  it("superAdminLoader should allow superadmins", async () => {
    useAuthStore.getState().setAuth({
      accessToken: "token",
      refreshToken: "refresh",
      expiresIn: 3600,
      refreshExpiresIn: 7200,
      isSuperadmin: true,
      user: {
        id: "1",
        email: "admin@example.com",
        firstName: "Super",
        lastName: "Admin",
        isSuperadmin: true,
        roles: ["admin"],
      },
    });

    const result = superAdminLoader();
    expect(result).toBeNull();
  });
});
