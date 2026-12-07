import { expect, test } from "@playwright/test";

import { expectNoA11yViolations, signIn } from "./helpers";

test("student orders, worker prepares it, student sees it go live", async ({ browser }) => {
  const note = `e2e ${Date.now()}`;

  // --- Student builds an order ---
  const student = await signIn(browser, "student@example.com");
  await expect(student.getByRole("heading", { name: "Tonight's menu" })).toBeVisible();

  await student.getByRole("button", { name: "Add Cheese Pizza to cart" }).click();
  const dialog = student.getByRole("dialog", { name: "Cheese Pizza" });
  await dialog.getByRole("radio", { name: "Thin" }).check();
  await dialog.getByRole("checkbox", { name: "Pepperoni" }).check();
  await dialog.getByRole("button", { name: "Add to cart · $9.75" }).click();
  await student.getByRole("button", { name: "Add Mozzarella Sticks to cart" }).click();

  await student.getByRole("link", { name: "Cart, 2 items" }).click();
  await student.getByRole("radio", { name: "Cash" }).check();
  await student.getByLabel("Notes for the kitchen (optional)").fill(note);
  await student.getByRole("button", { name: "Place order · $15.00" }).click();

  await expect(student).toHaveURL(/\/orders\/\d+$/);
  const orderId = student.url().split("/").pop()!;
  await expect(student.getByRole("heading", { name: `Order #${orderId}` })).toBeVisible();
  await expect(student.getByRole("listitem").filter({ hasText: "Received" })).toHaveAttribute(
    "aria-current",
    "step",
  );

  // --- Worker sees it arrive and moves it along ---
  const worker = await signIn(browser, "worker@example.com");
  await expect(worker).toHaveURL(/\/worker$/);
  const ticket = worker.getByRole("article", { name: `Order #${orderId}` });
  await expect(ticket).toContainText(note);
  await ticket.getByRole("button", { name: /Start preparing/ }).click();

  // The student's page updates without a reload
  await expect(student.getByText("The kitchen is preparing your food.")).toBeVisible();

  await ticket.getByRole("button", { name: /Mark ready/ }).click();
  await expect(student.getByText(/Your order is ready!/)).toBeVisible();
  await expect(student.getByText(`Order #${orderId} is ready!`)).toBeVisible(); // toast

  await ticket.getByRole("button", { name: /Picked up/ }).click();
  await expect(student.getByText("Picked up. Enjoy your food!")).toBeVisible();
  await expect(student.getByText("Cash at pickup · Paid")).toBeVisible();
  await expect(ticket).toHaveCount(0);
});

test.describe("accessibility (axe, WCAG 2.1 AA)", () => {
  test("sign-in page", async ({ page }) => {
    await page.goto("/login");
    await expectNoA11yViolations(page);
  });

  test("student menu and cart", async ({ browser }) => {
    const page = await signIn(browser, "student@example.com");
    await expect(page.getByRole("heading", { name: "Cheese Pizza" })).toBeVisible();
    await expectNoA11yViolations(page);

    await page.getByRole("button", { name: "Add Mozzarella Sticks to cart" }).click();
    await page.getByRole("link", { name: /^Cart/ }).click();
    await expect(page.getByRole("heading", { name: "Checkout" })).toBeVisible();
    await expectNoA11yViolations(page);
  });

  test("worker board and admin panel", async ({ browser }) => {
    const worker = await signIn(browser, "worker@example.com");
    await expect(worker.getByRole("heading", { name: "Order board" })).toBeVisible();
    await expectNoA11yViolations(worker);

    const admin = await signIn(browser, "admin@example.com");
    await expect(admin.getByRole("table")).toBeVisible();
    await expectNoA11yViolations(admin);
    await admin.getByRole("link", { name: "Users" }).click();
    await expect(admin.getByRole("table")).toBeVisible();
    await expectNoA11yViolations(admin);
  });
});
