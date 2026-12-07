import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import axe from "axe-core";
import type { ReactElement } from "react";
import { MemoryRouter, Route, Routes, useLocation } from "react-router-dom";

import { Toaster } from "@/components/ui/toaster";
import { useAuthStore } from "@/stores/authStore";
import { useCartStore } from "@/stores/cartStore";
import { useToastStore } from "@/stores/toastStore";
import type { User } from "@/types/api";

export function createTestQueryClient() {
  return new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  });
}

/** Shows the current location so tests can assert on navigation. */
function LocationProbe() {
  const location = useLocation();
  return <div data-testid="location">{location.pathname + location.search}</div>;
}

interface RenderOptions {
  route?: string;
  path?: string;
  user?: User | null;
  queryClient?: QueryClient;
  extraRoutes?: ReactElement;
}

export function renderWithProviders(ui: ReactElement, options: RenderOptions = {}) {
  const { route = "/", path = "*", user = null, extraRoutes } = options;
  const queryClient = options.queryClient ?? createTestQueryClient();

  useAuthStore.setState({ token: user ? "test-token" : null, user, sessionExpired: false });
  useCartStore.setState({ items: [] });
  useToastStore.setState({ toasts: [] });

  const view = render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter initialEntries={[route]}>
        <Routes>
          <Route path={path} element={ui} />
          {extraRoutes}
        </Routes>
        <LocationProbe />
        <Toaster />
      </MemoryRouter>
    </QueryClientProvider>,
  );

  return { ...view, queryClient, user: userEvent.setup() };
}

/** Run axe-core against a rendered container (colour contrast is checked in Playwright). */
export async function axeViolations(container: Element) {
  const results = await axe.run(container, {
    rules: { "color-contrast": { enabled: false }, region: { enabled: false } },
  });
  return results.violations.map((v) => `${v.id}: ${v.help} (${v.nodes.length})`);
}
