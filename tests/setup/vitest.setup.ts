import "@testing-library/jest-dom";
import { beforeAll, afterEach, afterAll, vi } from "vitest";
import { server } from "../../src/mocks/server";
import { useAuthStore } from "../../src/store/useAuthStore";

// Mock the auth store to reset state
const initialState = useAuthStore.getState();

beforeAll(() => {
  // Establish API mocking before all tests.
  server.listen({ onUnhandledRequest: "error" });
});

afterEach(() => {
  // Reset any request handlers that we may add during the tests,
  // so they don't affect other tests.
  server.resetHandlers();

  // Reset the auth store
  useAuthStore.setState(initialState, true);
});

afterAll(() => {
  // Clean up after the tests are finished.
  server.close();
});

// Mock window.matchMedia
Object.defineProperty(window, "matchMedia", {
  writable: true,
  value: vi.fn().mockImplementation((query) => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: vi.fn(), // deprecated
    removeListener: vi.fn(), // deprecated
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    dispatchEvent: vi.fn(),
  })),
});
