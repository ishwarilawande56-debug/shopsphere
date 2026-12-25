import { expect, test } from "@playwright/test";

test("a customer can open a product and add it to the cart", async ({ page }) => {
  await page.goto("/");
  await page.locator('a[href^="/products/"]').first().click();
  await expect(page).toHaveURL(/\/products\/\d+/);

  await page.getByRole("button", { name: "Add to cart" }).click();
  await expect(page.getByRole("status")).toContainText("Added 1 to cart");

  await page.goto("/cart");
  await expect(page.getByRole("heading", { name: "Shopping cart (1)" })).toBeVisible();
});

test("login shows an error for a wrong password", async ({ page }) => {
  await page.goto("/login");
  await page.getByLabel("Username or email").fill("emilys");
  await page.getByLabel("Password").fill("wrong-password");
  await page.getByRole("button", { name: "Log in" }).click();
  await expect(page.getByText("Invalid username or password")).toBeVisible();
});
