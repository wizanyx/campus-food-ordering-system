import { http, HttpResponse } from "msw";
import { setupServer } from "msw/node";

import { categories, menuItems } from "@/test/fixtures";

export const API = "*/api/v1";

/** Default happy-path handlers; individual tests override them with server.use(). */
export const handlers = [
  http.get(`${API}/categories`, () => HttpResponse.json(categories)),
  http.get(`${API}/items`, () => HttpResponse.json(menuItems)),
  http.get(`${API}/operating-hours`, () => HttpResponse.json([])),
  http.get(`${API}/config`, () =>
    HttpResponse.json({
      app_name: "Test",
      stripe_enabled: false,
      email_enabled: false,
      sms_enabled: false,
    }),
  ),
  http.get(`${API}/orders`, () => HttpResponse.json([])),
];

export const server = setupServer(...handlers);
