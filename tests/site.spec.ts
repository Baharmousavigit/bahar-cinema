import { test, expect } from "@playwright/test";
test("responsive catalogue", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("h1")).toHaveText("میان‌ستاره‌ای");
  for (const width of [1920, 1440, 1024, 768, 390, 320]) {
    await page.setViewportSize({ width, height: 850 });
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBe(width);
    if (width === 1440 || width === 390)
      await page.screenshot({ path: "test-results/" + width + ".png" });
  }
  const strip = page.locator(".feature-strip");
  await strip.focus();
  await page.keyboard.press("ArrowLeft");
  await expect(page.locator(".featured").nth(1)).toBeInViewport({ ratio: 0.9 });
  await page.getByRole("searchbox").fill("inception");
  await page.getByRole("button", { name: "جستجو" }).click();
  await expect(page.locator("input")).toHaveValue("inception");
  await expect(page.locator(".card")).toHaveCount(1);
  await page.locator(".card").click();
  await page.getByLabel("پسندیدن").click();
  await page.getByLabel("بعداً می‌بینم").click();
  await page.getByLabel("4 ستاره").click();
  await page.locator("textarea").fill("آزمایش");
  await page.getByText("ذخیره نقد").click();
  await page.reload();
  await expect(page.locator("textarea")).toHaveValue("آزمایش");
  await page.getByText("کریستوفر نولان").click();
  await expect(page.locator(".card")).toHaveCount(2);
  await page.getByText("فهرست من").click();
  for (const name of [
    "علاقه‌مندی‌ها",
    "بعداً می‌بینم",
    "تاریخچه",
    "نقدهای من",
  ]) {
    await page.getByRole("button", { name, exact: true }).click();
    await expect(page.locator(".card strong")).toHaveText("تلقین");
  }
  await page.getByText("سریال‌ها", { exact: true }).click();
  await expect(page.locator("h1")).toHaveText("سریال‌ها");
  await page.locator(".card").first().click();
  await page.getByLabel("فصل").selectOption("2");
  await expect(page.locator(".episode")).toHaveCount(8);
});
