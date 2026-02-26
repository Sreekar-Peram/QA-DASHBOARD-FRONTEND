import { render, screen, waitFor } from "../../utils/test-utils";
import { LoginPage } from "../../../src/features/auth/pages/LoginPage";
import {
  mockValidLoginCredentials,
  mockAuthResponse,
} from "../../fixtures/auth.fixtures";
import { http, HttpResponse } from "msw";
import { server } from "../../../src/mocks/server";
import userEvent from "@testing-library/user-event";
import { vi } from "vitest";

// Mock useNavigate
const navigateMock = vi.fn();
vi.mock("react-router-dom", async () => {
  const actual = await vi.importActual("react-router-dom");
  return {
    ...actual,
    useNavigate: () => navigateMock,
  };
});

describe("LoginPage Integration", () => {
  it("should login successfully with valid credentials", async () => {
    // Setup MSW handler for this specific test
    server.use(
      http.post("*/api/auth/login", () => {
        return HttpResponse.json(mockAuthResponse);
      }),
    );

    render(<LoginPage />);

    const emailInput = screen.getByLabelText(/email/i);
    const passwordInput = screen.getByLabelText(/password/i);
    const submitButton = screen.getByRole("button", { name: /sign in/i });

    const user = userEvent.setup();

    await user.type(emailInput, mockValidLoginCredentials.email);
    await user.type(passwordInput, mockValidLoginCredentials.password);

    await user.click(submitButton);

    // Assert successful redirection
    await waitFor(() => {
      expect(navigateMock).toHaveBeenCalledWith("/");
    });
  });

  it("should show error message on failed login", async () => {
    server.use(
      http.post("*/api/auth/login", () => {
        return new HttpResponse(null, { status: 401 });
      }),
    );

    render(<LoginPage />);

    const user = userEvent.setup();
    const emailInput = screen.getByLabelText(/email/i);
    const passwordInput = screen.getByLabelText(/password/i);
    const submitButton = screen.getByRole("button", { name: /sign in/i });

    await user.type(emailInput, "wrong@example.com");
    await user.type(passwordInput, "wrongpassword");
    await user.click(submitButton);

    await waitFor(() => {
      expect(
        screen.getByText(/request failed with status code 401/i),
      ).toBeInTheDocument();
    });
  });
});
