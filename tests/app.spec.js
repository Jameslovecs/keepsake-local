import { test, expect } from "@playwright/test";
test("sample library supports search, favorites, editing, removal, and clearing", async ({
  page,
}) => {
  await page.goto("/");
  await page
    .getByRole("button", { name: "Try sample library", exact: true })
    .click();
  await expect(page.locator(".card")).toHaveCount(6);
  await page.getByRole("searchbox").fill("passport alex");
  await expect(page.locator(".card")).toHaveCount(1);
  await page
    .getByRole("button", { name: "Open Passport · Alex Morgan", exact: true })
    .click();
  await page.getByLabel("Document name").fill("My travel passport");
  await page.getByLabel("Notes", { exact: true }).fill("Travel folder");
  await page.getByRole("button", { name: "Save changes" }).click();
  await page.getByRole("searchbox").fill("travel folder");
  await expect(page.locator(".card")).toHaveCount(1);
  await page.getByRole("searchbox").fill("");
  await page.getByRole("button", { name: "Favorites", exact: true }).click();
  await expect(page.locator(".card")).toHaveCount(2);
  await page
    .getByRole("button", { name: "Unfavorite My travel passport" })
    .click();
  await expect(page.locator(".card")).toHaveCount(1);
  await page.getByRole("button", { name: "All items", exact: true }).click();
  await page.getByRole("button", { name: "Open My travel passport" }).click();
  await page.getByRole("button", { name: "Remove", exact: true }).click();
  await expect(page.locator(".card")).toHaveCount(5);
  page.once("dialog", (d) => d.accept());
  await page.getByRole("button", { name: "Clear library" }).click();
  await expect(page.locator(".card")).toHaveCount(0);
});
test("real local OCR classifies a synthetic image without document upload", async ({
  page,
}) => {
  const requests = [];
  const errors = [];
  page.on("request", (r) =>
    requests.push({ url: r.url(), method: r.method() }),
  );
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto("/");
  const data = await page.evaluate(() => {
    const c = document.createElement("canvas");
    c.width = 1200;
    c.height = 700;
    const x = c.getContext("2d");
    x.fillStyle = "white";
    x.fillRect(0, 0, c.width, c.height);
    x.fillStyle = "black";
    x.font = "48px Arial";
    [
      "AUTOMOBILE INSURANCE",
      "Policy number SAMPLE 12345",
      "Insured: Alex Morgan",
      "Coverage period January 2026",
      "FICTIONAL TEST DOCUMENT",
    ].forEach((t, i) => x.fillText(t, 60, 100 + i * 100));
    return c.toDataURL("image/png").split(",")[1];
  });
  await page
    .locator("#file-input")
    .setInputFiles({
      name: "insurance-test.png",
      mimeType: "image/png",
      buffer: Buffer.from(data, "base64"),
    });
  await expect(page.locator(".card")).toHaveCount(1, { timeout: 100000 });
  await expect(page.locator(".tag")).toHaveText("Insurance");
  await page
    .getByRole("button", { name: "Open insurance-test", exact: true })
    .click();
  await expect(page.getByLabel("Recognized text")).toContainText("");
  expect(await page.getByLabel("Recognized text").inputValue()).toMatch(
    /AUTOMOBILE INSURANCE/i,
  );
  await page.getByRole("button", { name: "Save changes" }).click();
  await page.getByRole("button", { name: "Needs review", exact: true }).click();
  await expect(page.locator(".card")).toHaveCount(0);
  const origin = new URL(page.url()).origin;
  expect(
    requests.filter(
      (r) => r.url.startsWith("http") && new URL(r.url).origin !== origin,
    ),
  ).toEqual([]);
  expect(requests.filter((r) => r.method !== "GET")).toEqual([]);
  expect(errors).toEqual([]);
  await page.reload();
  await expect(page.locator(".card")).toHaveCount(0);
});
test("mobile layout fits and unsupported files fail gracefully", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await page
    .getByRole("button", { name: "Try sample library", exact: true })
    .click();
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth,
    ),
  ).toBe(true);
  await page
    .locator("#file-input")
    .setInputFiles({
      name: "test.pdf",
      mimeType: "application/pdf",
      buffer: Buffer.from("invalid"),
    });
  await expect(page.locator("#processing")).toContainText("Skipped");
  await page.screenshot({ path: "test-results/mobile.png", fullPage: true });
});
