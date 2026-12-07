import { screen } from "@testing-library/react";
import { http, HttpResponse } from "msw";
import { describe, expect, it } from "vitest";

import Login from "@/pages/Login";
import { useAuthStore } from "@/stores/authStore";
import { makeUser } from "@/test/fixtures";
import { API, server } from "@/test/server";
import { axeViolations, renderWithProviders } from "@/test/utils";

function mockLogin(user = makeUser()) {
  server.use(
    http.post(`${API}/auth/login`, async ({ request }) => {
      const body = (await request.json()) as { password: string };
      return body.password === "password123"
        ? HttpResponse.json({ access_token: "jwt-123", token_type: "bearer" })
        : HttpResponse.json({ detail: "Incorrect email or password" }, { status: 401 });
    }),
    http.get(`${API}/users/me`, ({ request }) =>
      request.headers.get("Authorization") === "Bearer jwt-123"
        ? HttpResponse.json(user)
        : HttpResponse.json({ detail: "Not authenticated" }, { status: 401 }),
    ),
  );
}

describe("Login page", () => {
  it("validates the form before calling the API", async () => {
    const { user } = renderWithProviders(<Login />, { route: "/login", path: "/login" });

    await user.click(screen.getByRole("button", { name: "Sign in" }));

    const email = screen.getByLabelText("Email");
    expect(email).toHaveAttribute("aria-invalid", "true");
    expect(email).toHaveAccessibleDescription("Enter a valid email address.");
    expect(screen.getByLabelText("Password")).toHaveAccessibleDescription("Enter your password.");
  });

  it("signs a worker in and sends them to the order board", async () => {
    mockLogin(makeUser({ role: "worker", email: "worker@example.com" }));
    const { user } = renderWithProviders(<Login />, { route: "/login", path: "/login" });

    await user.type(screen.getByLabelText("Email"), "worker@example.com");
    await user.type(screen.getByLabelText("Password"), "password123");
    await user.click(screen.getByRole("button", { name: "Sign in" }));

    expect(await screen.findByTestId("location")).toHaveTextContent("/worker");
    expect(useAuthStore.getState().token).toBe("jwt-123");
    expect(useAuthStore.getState().user?.role).toBe("worker");
  });

  it("returns to the page the user originally asked for", async () => {
    mockLogin();
    const { user } = renderWithProviders(<Login />, { route: "/login", path: "/login" });
    // Demo buttons fill in both fields
    await user.click(screen.getByRole("button", { name: "Use Student" }));
    await user.click(screen.getByRole("button", { name: "Sign in" }));
    expect(await screen.findByTestId("location")).toHaveTextContent("/menu");
  });

  it("shows the server's error message on bad credentials", async () => {
    mockLogin();
    const { user } = renderWithProviders(<Login />, { route: "/login", path: "/login" });

    await user.type(screen.getByLabelText("Email"), "student@example.com");
    await user.type(screen.getByLabelText("Password"), "wrong-password");
    await user.click(screen.getByRole("button", { name: "Sign in" }));

    expect(await screen.findByRole("alert")).toHaveTextContent("Incorrect email or password");
    expect(useAuthStore.getState().token).toBeNull();
  });

  it("has no detectable accessibility violations", async () => {
    const { container } = renderWithProviders(<Login />, { route: "/login", path: "/login" });
    expect(await axeViolations(container)).toEqual([]);
  });
});
