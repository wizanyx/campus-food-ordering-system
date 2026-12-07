import { screen } from "@testing-library/react";
import { Route } from "react-router-dom";
import { describe, expect, it } from "vitest";

import RequireAuth from "@/components/layout/RequireAuth";
import { makeUser } from "@/test/fixtures";
import { renderWithProviders } from "@/test/utils";

const guarded = (
  <Route element={<RequireAuth roles={["admin"]} />}>
    <Route path="/admin" element={<h1>Admin area</h1>} />
  </Route>
);

describe("RequireAuth", () => {
  it("sends anonymous visitors to the login page", () => {
    renderWithProviders(<p>login</p>, { route: "/admin", path: "/login", extraRoutes: guarded });
    expect(screen.getByTestId("location")).toHaveTextContent("/login");
  });

  it("sends users without the role to their own home page", () => {
    renderWithProviders(<p>menu</p>, {
      route: "/admin",
      path: "/menu",
      extraRoutes: guarded,
      user: makeUser({ role: "student" }),
    });
    expect(screen.getByTestId("location")).toHaveTextContent("/menu");
  });

  it("renders the page for users with the role", () => {
    renderWithProviders(<p>other</p>, {
      route: "/admin",
      path: "/other",
      extraRoutes: guarded,
      user: makeUser({ role: "admin" }),
    });
    expect(screen.getByRole("heading", { name: "Admin area" })).toBeInTheDocument();
  });
});
