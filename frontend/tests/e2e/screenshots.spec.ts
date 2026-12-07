/**
 * Regenerates the README screenshots in docs/img. Skipped unless SCREENSHOTS=1:
 *
 *   make db-seed-reset && cd frontend && npm run screenshots
 */
import { expect, test, type Browser, type Page } from "@playwright/test";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { PASSWORD } from "./helpers";

const OUT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../../docs/img");
const DESKTOP = { width: 1280, height: 800 };
const MOBILE = { width: 390, height: 844 };

test.skip(!process.env.SCREENSHOTS, "set SCREENSHOTS=1 to regenerate docs/img");

async function open(browser: Browser, email: string | null, viewport = DESKTOP): Promise<Page> {
  const context = await browser.newContext({ viewport, deviceScaleFactor: 2 });
  const page = await context.newPage();
  if (email) {
    await page.goto("/login");
    await page.getByLabel("Email").fill(email);
    await page.getByLabel("Password").fill(PASSWORD);
    await page.getByRole("button", { name: "Sign in" }).click();
    await expect(page).not.toHaveURL(/\/login/);
  }
  return page;
}

async function placeOrder(page: Page, items: string[], method = "Dining Dollars") {
  await page.goto("/menu");
  for (const item of items) {
    await page.getByRole("button", { name: `Add ${item} to cart` }).click();
    const dialog = page.getByRole("dialog");
    const customizable = await dialog
      .waitFor({ timeout: 1500 })
      .then(() => true)
      .catch(() => false);
    if (customizable) {
      for (const group of await dialog.getByRole("radiogroup").all()) {
        await group.getByRole("radio").first().check();
      }
      await dialog.getByRole("button", { name: /Add to cart/ }).click();
    }
  }
  await page.goto("/cart");
  await page.getByRole("radio", { name: method }).check();
  await page.getByRole("button", { name: /place order/i }).click();
  await expect(page).toHaveURL(/\/orders\/\d+$/);
  return page.url().split("/").pop()!;
}

const shot = (page: Page, name: string, fullPage = false) =>
  page.screenshot({ path: `${OUT}/${name}.png`, fullPage });

test("capture README screenshots", async ({ browser }) => {
  test.setTimeout(120_000);

  const login = await open(browser, null);
  await login.goto("/login");
  await shot(login, "login");

  // Fill the board with orders in different states
  const riley = await open(browser, "student2@example.com");
  const first = await placeOrder(riley, ["Scot Burger", "Waffle Fries"]);
  const second = await placeOrder(riley, ["Boneless Wings", "Milkshake"], "Cash");
  const student = await open(browser, "student@example.com");
  const mine = await placeOrder(student, ["Cheese Pizza", "Mozzarella Sticks"]);
  await placeOrder(student, ["Chicken Quesadilla"], "Cash");

  const worker = await open(browser, "worker@example.com");
  await worker
    .getByRole("article", { name: `Order #${first}` })
    .getByRole("button", { name: /Start preparing/ })
    .click();
  const secondTicket = worker.getByRole("article", { name: `Order #${second}` });
  await secondTicket.getByRole("button", { name: /Start preparing/ }).click();
  await secondTicket.getByRole("button", { name: /Mark ready/ }).click();
  await worker.waitForTimeout(500);
  await shot(worker, "worker-board");

  const mineTicket = worker.getByRole("article", { name: `Order #${mine}` });
  await mineTicket.getByRole("button", { name: /Start preparing/ }).click();
  await mineTicket.getByRole("button", { name: /Mark ready/ }).click();
  await student.goto(`/orders/${mine}`);
  await expect(student.getByText(/Your order is ready!/)).toBeVisible();
  await shot(student, "order-tracking");

  await student.goto("/menu");
  await expect(student.getByRole("heading", { name: "Cheese Pizza" })).toBeVisible();
  await shot(student, "menu");
  await student.getByRole("button", { name: "Add Cheese Pizza to cart" }).click();
  await student
    .getByRole("dialog")
    .getByRole("button", { name: /Add to cart/ })
    .click();
  await shot(student, "customize-validation");
  await student.keyboard.press("Escape");

  await student.getByRole("button", { name: "Add Scot Burger to cart" }).click();
  const dialog = student.getByRole("dialog");
  await dialog.getByRole("radio", { name: "Pepper jack" }).check();
  await dialog.getByRole("checkbox", { name: "Bacon" }).check();
  await dialog.getByRole("button", { name: /Add to cart/ }).click();
  await student.getByRole("button", { name: "Add Mozzarella Sticks to cart" }).click();
  await student.goto("/cart");
  await student.getByRole("radio", { name: "Credit / debit card" }).check();
  await shot(student, "cart");

  const admin = await open(browser, "admin@example.com");
  await admin.goto("/admin/menu");
  await expect(admin.getByRole("table")).toBeVisible();
  await shot(admin, "admin-menu");
  await admin.goto("/admin/users");
  await expect(admin.getByRole("table")).toBeVisible();
  await shot(admin, "admin-users");

  // Mobile
  const mobile = await open(browser, "student@example.com", MOBILE);
  await mobile.goto("/menu");
  await expect(mobile.getByRole("heading", { name: "Cheese Pizza" })).toBeVisible();
  await shot(mobile, "mobile-menu");
  await mobile.goto(`/orders/${mine}`);
  await expect(mobile.getByText(/Your order is ready!/)).toBeVisible();
  await shot(mobile, "mobile-order-tracking");
  const mobileWorker = await open(browser, "worker@example.com", MOBILE);
  await expect(mobileWorker.getByRole("heading", { name: "Order board" })).toBeVisible();
  await shot(mobileWorker, "mobile-worker-board");
});
